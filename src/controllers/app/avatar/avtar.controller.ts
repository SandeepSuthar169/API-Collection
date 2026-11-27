import pool from "@/db/pool";
import logger from "@/logger/winston.logger";
import cloudinary from "@/config/cloudinary";
import type { Request, Response } from "express";
import { AppError } from "@/utiles/error.utiles";
import type { UploadApiResponse } from "cloudinary";
import { asyncHandler } from "@/middlewares/asyncHandler.middleware";
import { 
    avatarParamsSchema, 
    createAvatarBodySchema,
    getAvatarQuerySchema, 
    randomAvatarQuerySchema,
    type Avatar, 
} from "@/validation/app/avatars/avatara.validation";
import { uploadedImage } from "@/middlewares/uploadImage.middleware";


export const createAvatars = asyncHandler(async (req: Request, res: Response) => {

  const parsedBody = createAvatarBodySchema.safeParse(req.body);
  
  if (!parsedBody.success) {
    throw new AppError(parsedBody.error.issues[0]?.message ?? "Invalid request body", 400);
  }
  
  if (!req.file) throw new AppError("Image is required", 400);

  const { categories, image_name } = parsedBody.data;

  let uploaded: UploadApiResponse;
  
  try {
    uploaded = await uploadedImage(req.file.buffer, `avatars/${categories.toLowerCase()}`);
  } catch (error) {
    logger.error(`Cloudinary upload failed: ${error instanceof Error ? error.message : String(error)}`);
    throw new AppError("Failed to upload avatar image_url", 502);
  }

  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [categories]);

    const result = await client.query<Avatar>(
      `INSERT INTO avatars (
              image_url, 
              image_name, 
              categories
      )
      VALUES (
          $1, 
          $2, 
          $3
      )
      RETURNING 
          id, 
          image_url, 
          image_name, 
          categories, 
          "created_At"
          `,[
              uploaded.secure_url, 
              image_name, 
              categories
            ],
    );

    await client.query("COMMIT");

    logger.info(`Avatar created: id=${result.rows[0]?.id}, category=${categories}`);

    res.status(201).json({
      success: true,
      message: "Avatar created successfully",
      data: result.rows[0],
    });
  } catch (error) {
   
    await client.query("ROLLBACK");
    logger.error(`Avatar insert failed: ${error instanceof Error ? error.message : String(error)}`);
    throw new AppError("Failed to save avatar", 500);
  } finally {
    client.release(); // always give the connection back to the pool
  }
});

export const getAvatarById = asyncHandler (async (req: Request, res: Response) => {
    // try {
        const parsed = avatarParamsSchema.safeParse(req.params);

        if (!parsed.success) throw new AppError("Invalid avatar id", 400);       
        
        const { id } = parsed.data

        const result = await pool.query<Avatar>(`
            SELECT 
                id, 
                image_url, 
                image_name, 
                categories, 
                "created_At"
            FROM avatars
            WHERE id = $1
        `, [id])

        const avatar = result.rows[0]

        if(!avatar) throw new AppError("Avatar not found", 400)
        
        logger.info("Avatar Fetched", {avatarId: id})

        res.status(200).json({
          success: true,
          message: "Avatar fetched successfully",
          data: result.rows[0]
        })

    // } catch (error) {
    //   console.error(error);
    //   throw new AppError("Internal server Error", 500)

    // }
})


export const getAllAvatars = asyncHandler (async (req: Request, res: Response) => {
  // try {
    const parsed = getAvatarQuerySchema.safeParse(req.query);

    if (!parsed.success) throw new AppError("Invalid pagination parameters", 400);

    const {page, limit} = parsed.data;
    const offset = (page - 1) * limit

    const [avatarsResult, countResult] = await Promise.all([
      pool.query<Avatar>(
        `SELECT
            id,
            image_url,
            image_name,
            categories,
            "created_At"
        FROM avatars
        ORDER BY Id DESC
        LIMIT $1 offset $2`,
        [limit, offset]
      ),
      pool.query<{ count: string }>(`SELECT COUNT(*) FROM avatars`)
    ])

    const total = parseInt(countResult.rows[0]?.count ?? "0", 10)

    logger.info("avatars fetched", { page,limit, return: avatarsResult.rowCount });

    res.status(200).json({
      success: true,
      message: "avatars fetched successfully",
      data: avatarsResult.rows,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: offset + avatarsResult.rows.length < total,
        hasPrevPage: page > 1,
      }
    })

  // } catch (error) {
  //   console.error(error);
  //   throw new AppError("Internal server error", 500)
  // }
}) 


export const getRamdomAvatar = asyncHandler (async (req: Request, res: Response) => {
  // try {
    const parsed = randomAvatarQuerySchema.safeParse(req.query);

    if(!parsed.success) throw new AppError(parsed.error.issues[0]?.message ?? "Invalid query parameters", 400);

    const { categories } = parsed.data
  
    const result = await pool.query<Avatar>(`
      SELECT 
        id,
        image_url,
        image_name,
        categories,
        "created_At"
      FROM avatars
      WHERE ($1::text IS NULL OR categories = $1)
      ORDER BY random()
      LIMIT 1`,
      [categories ?? null]
    )

    if(!result.rows[0]) throw new AppError(
      categories ? `No avatar found in "${categories}"`: "No avatars found", 
      400
    )

    res.setHeader("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Random avatar fetched successfully",
      data: result.rows[0]
    })
      
  // } catch (error) {
  //   console.error(error);
  //   throw new AppError("Internal server error", 500)
  // }
})