import pool from '@/db/pool';
import logger from '@/logger/winston.logger';
import type { Request, Response } from 'express';
import { AppError } from '@/utiles/error.utiles';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import {
  type Banner,
  bannerParamsSchema,
  createBannerSchema,
  getBannerQuerySchema,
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
      logger.info('Banner Updated', { todoId: updateResult.rows[0]?.id });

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
    // try {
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
    // } catch (error) {
    //   console.error(error);
    //   throw new AppError('Internal server error', 500);
    // }
  },
);

export const getAnnouncementBannerById = asyncHandler(
  async (req: Request, res: Response) => {
    try {
        // parsedId = Validation request parasm
        // Validate parsedId
        // get Id by parsedId
        // get data by Id and store in result
        // get data from result
        // Validate result
        // return logger
        // return success and data 
      
    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);

export const deleteAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {
    try {
        // parsedId = Validation request parasm
        // Validate parsedId
        // get Id by parsedId
        // Delete data by Id and store in result
        // validate result 
        // return logger
        // return sucess 

    } catch (error) {
      console.error(error);
      throw new AppError('Internal server error', 500);
    }
  },
);


export const activateAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {},
);

export const deactivateAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {},
);

export const scheduleAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {},
);

export const extendAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {},
);

export const duplicateAnnouncementBanner = asyncHandler(
  async (req: Request, res: Response) => {},
);
