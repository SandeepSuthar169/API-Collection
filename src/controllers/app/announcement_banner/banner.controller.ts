import pool from '@/db/pool';
import logger from '@/logger/winston.logger';
import type { Request, Response } from 'express';
import { AppError } from '@/utiles/error.utiles';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import {
  type Banner,
  bannerParamsSchema,
  createBannerSchema,
  extendBannerSchema,
  getBannerQuerySchema,
  scheduleBannerSchema,
  toggleActiveBannerSchema,
  updateBannerSchema,
} from '@/validation/app/announcement_banner/banner.validation';

export const createAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const parsedBody = createBannerSchema.safeParse(req.body);

      if (!parsedBody.success) {
        const details = parsedBody.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ');
        throw new AppError(`Invalid request body - ${details}`, 400);
      }

      const {
        title,
        subtitle,
        price,
        event_Date,
        links,
        is_Active,
        starts_At,
        ends_At,
      } = parsedBody.data;

      const result = await pool.query<Banner>(
        `INSERT INTO announcement_banner (
         title,
         subtitle,
         price,
         "event_Date",
         links,
         "is_Active",
         "starts_At",
         "ends_At"
       )
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
       RETURNING
         id,
         title,
         subtitle,
         price,
         "event_Date",
         links,
         "is_Active",
         "starts_At",
         "ends_At",
         created_at,
         updated_at`,
        [
          title,
          subtitle,
          price,
          event_Date,
          JSON.stringify(links),
          is_Active,
          starts_At,
          ends_At,
        ],
      );

      logger.info('Announcement Banner created', {
        bannerId: result.rows[0]?.id,
      });

      if (!result || result.rows.length === 0 || result.rows[0] === undefined)
        throw new AppError('Banner not found', 404);

      res.status(201).json({
        success: true,
        message: 'Announcement Banner created successfully',
        data: result.rows[0],
      });
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const updateAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const parsedId = bannerParamsSchema.safeParse(req.params);
      const parsedBody = updateBannerSchema.safeParse(req.body);

      if (!parsedId.success)
        throw new AppError(
          parsedId.error.issues[0]?.message ?? 'Invalid Banner Id',
          400,
        );

      if (!parsedBody.success) {
        const details = parsedBody.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ');
        throw new AppError(`Invalid request body - ${details}`, 400);
      }

      const { id } = parsedId.data;
      const {
        subtitle,
        price,
        ends_At,
        event_Date,
        is_Active,
        links,
        starts_At,
        title,
      } = parsedBody.data;

      const existingBanner = await pool.query<Banner>(
        `SELECT 
            id,
            title,
            subtitle,
            price,
            "event_Date",
            links,
            "is_Active",
            "starts_At",
            "ends_At"
        FROM announcement_banner
        WHERE id = $1`,
        [id],
      );

      const currentBanner = existingBanner.rows[0];

      if (!currentBanner) throw new AppError('Banner not found', 404);

      const updateTitle = title !== undefined ? title : currentBanner?.title;

      if (!updateTitle || updateTitle.trim().length === 0)
        throw new AppError('Title cannot be empty', 400);

      const updateSubtitle =
        subtitle !== undefined ? subtitle : currentBanner?.subtitle;

      const updatePrice = price !== undefined ? price : currentBanner?.price;

      const updateEventDate =
        event_Date !== undefined ? event_Date : currentBanner.event_Date;

      const updateLinks = links !== undefined ? links : currentBanner.links;

      const updateIsActive =
        is_Active !== undefined ? is_Active : currentBanner.is_Active;

      const updateStartAt =
        starts_At !== undefined ? starts_At : currentBanner.starts_At;

      const updateEndAt =
        ends_At !== undefined ? ends_At : currentBanner.ends_At;

      const updateResult = await pool.query<Banner>(
        `
          UPDATE announcement_banner
          SET 
            title = $1,
            subtitle = $2,
            price = $3,
            "event_Date" = $4,
            links = $5::jsonb,
            "is_Active" = $6,
            "starts_At" = $7,
            "ends_At" = $8,
            "updated_at" = CURRENT_TIMESTAMP
          WHERE id = $9
          RETURNING 
              id, 
              title,
              subtitle,
              price,
              "event_Date",
              links,
              "is_Active",
              "starts_At",
              "ends_At",
              "created_at"
              "updated_at"`,
        [
          updateTitle,
          updateSubtitle,
          updatePrice,
          updateEventDate,
          JSON.stringify(updateLinks),
          updateIsActive,
          updateStartAt,
          updateEndAt,
          id,
        ],
      );
      logger.info('Banner Updated', { BannerId: updateResult.rows[0]?.id });

      res.status(200).json({
        success: true,
        message: 'Banner update successfully',
        data: updateResult.rows[0],
      });
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const getAllAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const parsedQuery = getBannerQuerySchema.safeParse(req.query);

      if (!parsedQuery.success)
        throw new AppError('Invalid pagination parameters', 400);

      const { page, limit } = parsedQuery.data;
      const offset = (page - 1) * limit;

      const [bannerResult, countResult] = await Promise.all([
        pool.query<Banner>(
          `SELECT
              id,
              title,
              subtitle,
              price,
              "event_Date",
              links,
              "is_Active",
              "starts_At",
              "ends_At"
          FROM announcement_banner
          ORDER BY id DESC
          LIMIT $1 OFFSET $2
          `,
          [limit, offset],
        ),
        pool.query<{ count: string }>(
          'SELECT COUNT(*) AS count FROM announcement_banner',
        ),

      ]);

      const total = parseInt(countResult.rows[0]?.count ?? "0", 10);
     
      logger.info("Banner fetch", {
        page, limit, returned: bannerResult.rowCount 
      })

      res.status(200).json({
        success: true,
        message: "Banners fetched successfully",
        data: bannerResult.rows,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: offset + bannerResult.rows.length < total,
          hasPrevPage: page > 1,
        },
      });
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const getAnnouncementBannerById = asyncHandler(
  async (req: Request, res: Response) => {
    try {
        // parsedId = Validation request parasm
        const parsedId = bannerParamsSchema.safeParse(req.params)

        // Validate parsedId
        if(!parsedId.success) throw new AppError("Invalid request Id" ,400)

        // get Id by parsedId
        const { id } = parsedId.data
        
        // get data by Id and store in result
        const result = await pool.query<Banner>(
          `SELECT 
            id,
            title,
            subtitle,
            price,
            "event_Date",
            links,
            "is_Active",
            "starts_At",
            "ends_At"
        FROM announcement_banner
        WHERE id = $1`,
        [
          id
        ]
      )
        // get data from result
        const data = result.rows[0]

        // Validate result
        if(!data) throw new AppError("Banner result is not found!", 404)

        // return logger
        logger.info('Get Banner by Id', { BannerId: result.rows[0]?.id });

        // return success and data
        res.status(200).json({
          success: true,
          message: "Get banner is successfully!",
          data: result.rows[0]
        })
      
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const deleteAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    // try {
        // parsedId = Validation request parasm
        const parsedId = bannerParamsSchema.safeParse(req.params);
        
        // Validate parsedId
        if(!parsedId.success) throw new AppError("Invalid request parameters", 400)
        
        // get Id by parsedId
        const { id } = parsedId.data
        
        // Delete data by Id and store in result
        const result = await pool.query(`
          DELETE FROM announcement_banner
          WHERE id = $1`,
          [id]
        )

        // validate result 
        if(!result) throw new AppError("Failed to delete fields", 400)

        // return logger
        
        // return sucess 
        return res.status(200).json({
          success: true,
          message: "Banner fields delete successfully"
        })

    // } catch (error) {
    //   console.error(error);
    //   throw new AppError('Internal server error', 500);
    // }
  },
);

export const getActiveAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      // parsedQuery = Validation requiest params
      const parsedQuery = getBannerQuerySchema.safeParse(req.query);

      // validate parsedId
      if(!parsedQuery.success)  throw new AppError("Invalid parsed query", 400)

      // get page, limit by parsedQuery                                             
      const { limit, page } = parsedQuery.data
      
      // const get Offset
      const offset = ( page - 1 ) * limit                                         
      
      // set bannerResult, countResult using DB query is active = true
      const [bannerResult, countResult] = await Promise.all([
        pool.query<Banner>(
          `SELECT
              id,
              title,
              subtitle,
              price,
              "event_Date",
              links,
              "is_Active",
              "starts_At",
              "ends_At"
          FROM announcement_banner
          WHERE "is_Active" = TRUE
          ORDER BY id DESC
          LIMIT $1 OFFSET $2`,
          [limit, offset],
        ),
        pool.query<{ count: string }>(
          `SELECT COUNT(*) AS count
          FROM announcement_banner
          WHERE "is_Active" = TRUE`,
        ),
      ]);
      // count total from countResult
      const total = parseInt(countResult.rows[0]?.count ?? "0", 10)
      
      // logger info
      logger.info("Banner fetch", {
        page, limit, returned: bannerResult.rowCount 
      })

      // return success and data with meta
      return res.status(200).json({
        success: true,
        message: "Get Active Announcement Banner successfully",
        data: bannerResult.rows,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: offset + bannerResult.rows.length < total,
          hasPrevPage: page > 1,
        }}
      )
    
    } catch (error) {
      console.error(error);
      throw new AppError("Internal server error", 500)
    }
})

export const toggleActiveAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      // parsedId = Validation query params
      const parsedId = bannerParamsSchema.safeParse(req.params)
  
      // parsedBody = Validation query body
      const parsedBody = toggleActiveBannerSchema.safeParse(req.body)
      
      // validate parsedId and parsedBody
      if (!parsedId.success)
        throw new AppError(
          parsedId.error.issues[0]?.message ?? 'Invalid Banner Id',
          400,
        );

      if (!parsedBody.success) {
        throw new AppError("Invalid request body", 400);
      }      
      
      // get Id and is_Active from id and body
      const { id } = parsedId.data
      const { is_Active } = parsedBody.data

      // find existing query
      const existingBanner = await pool.query<Banner>(
        `SELECT 
            id,
            title,
            subtitle,
            price,
            "event_Date",
            links,
            "is_Active",
            "starts_At",
            "ends_At"
        FROM announcement_banner
        WHERE id = $1`,
        [id],
      );      

      // find currnet banner
      const currentBanner = existingBanner.rows[0]

      // Validate Current Banner
      if(!currentBanner) throw new AppError("Banner not found", 404);

      // Run query -> is_Active - true | false
      const toggleIsActive = is_Active != undefined ? is_Active : currentBanner.is_Active;

      // Update active run query
      const toggleBanner = await pool.query<Pick<Banner, "id" | "is_Active">>(
        `
          UPDATE announcement_banner
          SET
            "is_Active" = $1,
             "updated_at" = CURRENT_TIMESTAMP
          WHERE id = $2
          RETURNING 
            id,
            "is_Active"
        `,[
          toggleIsActive,
          id
        ]
      )

      // return logger
      logger.info('Banner Toggle Active', { BannerId: toggleBanner.rows[0]?.id })
      
      // return response
      res.status(200).json({
        success: true,
        message: "Banner active toggle successfully",
        data: toggleBanner.rows[0]
      })


    } catch (error) {
      console.error(error);
      throw new AppError("Internal server error", 500)
    }
  },
);

export const scheduleAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      // parsedId = Validation query params
      const parsedId = bannerParamsSchema.safeParse(req.params)
  
      // parsedBody = Validation query body
      const parsedBody = scheduleBannerSchema.safeParse(req.body)
      
      // validate parsedId and parsedBody
      if (!parsedId.success)
        throw new AppError(
          parsedId.error.issues[0]?.message ?? 'Invalid Banner Id',
          400,
        );

      if (!parsedBody.success) {
        throw new AppError("Invalid request body", 400);
      }      
      
      // get Id and starts_At and starts_At from id and body
      const { id } = parsedId.data
      const { starts_At, ends_At } = parsedBody.data

      // find existing query
      const existingBanner = await pool.query<Banner>(
        `SELECT 
            id,
            title,
            subtitle,
            price,
            "event_Date",
            links,
            "is_Active",
            "starts_At",
            "ends_At"
        FROM announcement_banner
        WHERE id = $1`,
        [id],
      );      

      // find currnet banner
      const currentBanner = existingBanner.rows[0]

      // Validate Current Banner
      if(!currentBanner) throw new AppError("Banner not found", 404);

      // Run query -> is_Active - true | false
      const startDuration = starts_At != undefined ? starts_At : currentBanner.starts_At;
      const endDuration = ends_At !=undefined ? ends_At : currentBanner.ends_At

      // Update schedule banner
      const scheduleBanner = await pool.query<Banner>(
        `
          UPDATE announcement_banner
          SET
            "starts_At" = $1,
            "ends_At" = $2,
            "updated_at" = CURRENT_TIMESTAMP
          WHERE id = $3
            AND $1::timestamptz < $2::timestamptz
          RETURNING
          id,
          "starts_At",
          "ends_At"
        `,
        [
          startDuration, 
          endDuration, 
          id
        ]
      );

      // return logger
      logger.info('Banner Toggle Active', { BannerId: scheduleBanner.rows[0]?.id })
      
      // return response
      res.status(200).json({
        success: true,
        message: "Banner schedule successfully",
        data: scheduleBanner.rows[0]
      })

    } catch (error) {
      console.error(error);
      throw new AppError("Internal server error", 500)
    }
  },
);

export const extendAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      // parsedId = Validation query params
      const parsedId = bannerParamsSchema.safeParse(req.params)
  
      // parsedBody = Validation query body
      const parsedBody = extendBannerSchema.safeParse(req.body)
      
      // validate parsedId and parsedBody
      if (!parsedId.success)
        throw new AppError(
          parsedId.error.issues[0]?.message ?? 'Invalid Banner Id',
          400,
        );

      if (!parsedBody.success) {
        throw new AppError("Invalid request body", 400);
      }      
      
      // get Id and starts_At and starts_At from id and body
      const { id } = parsedId.data
      const { ends_At } = parsedBody.data

      // find existing query
      const existingBanner = await pool.query<Banner>(
        `SELECT 
            id,
            title,
            subtitle,
            price,
            "event_Date",
            links,
            "is_Active",
            "starts_At",
            "ends_At"
        FROM announcement_banner
        WHERE id = $1`,
        [id],
      );      

      // find currnet banner
      const currentBanner = existingBanner.rows[0]

      // Validate Current Banner
      if(!currentBanner) throw new AppError("Banner not found", 404);

      // Run query -> is_Active - true | false
      const endDuration = ends_At !=undefined ? ends_At : currentBanner.ends_At

      // Update schedule banner
      const extendBanner = await pool.query<Banner>(
        `
          UPDATE announcement_banner
          SET
            "ends_At" = $1,
            "updated_at" = CURRENT_TIMESTAMP
          WHERE id = $2
          RETURNING
            id,
            "ends_At"
        `,
        [
          endDuration, 
          id
        ]
      );

      // return logger
      logger.info('Banner Extend', { BannerId: extendBanner.rows[0]?.id })
      
      // return response
      res.status(200).json({
        success: true,
        message: "Banner extend successfully",
        data: extendBanner.rows[0]
      })
      
    } catch (error) {
      console.error(error);
      throw new AppError("Internal server error", 500)
    }
  },
);

export const duplicateAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const parsedId = bannerParamsSchema.safeParse(req.params)

      if (!parsedId.success)
        throw new AppError(
          parsedId.error.issues[0]?.message ?? 'Invalid Banner Id',
          400,
      );
      
      const { id } = parsedId.data

      const duplicateBanner = await pool.query(
          `INSERT INTO announcement_banner (
            title, subtitle, price, "event_Date", links, "is_Active", "starts_At", "ends_At"
          )
          SELECT
            title || ' (Copy)',
            subtitle,
            price,
            "event_Date",
            links,
            FALSE,
            "starts_At",
            "ends_At"
          FROM announcement_banner
          WHERE id = $1
          RETURNING
              id,
              title,
              subtitle,
              price,
              "event_Date",
              links,
              "is_Active",
              "starts_At",
              "ends_At",
              created_at,
              updated_at
              `,
          [id]
        );

      if (!duplicateBanner || duplicateBanner.rows.length === 0 || duplicateBanner.rows[0] === undefined)
        throw new AppError('Banner not found', 404);

      logger.info('Announcement Banner duplicated', {
        originalBannerId: id,
        newBannerId: duplicateBanner.rows[0]?.id,
      });

      res.status(201).json({
        success: true,
        message: 'Announcement Banner duplicated successfully',
        data: duplicateBanner.rows[0],
      });

    } catch (error) {
      console.error(error);
      throw new AppError("Internal server error", 500)
    }
  },
);
