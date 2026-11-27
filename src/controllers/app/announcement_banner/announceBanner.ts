import pool from "@/db/pool";
import logger from "@/logger/winston.logger";
import type { Request, Response } from "express";
import { AppError } from "@/utiles/error.utiles";
import { asyncHandler } from "@/middlewares/asyncHandler.middleware";
import { extend } from "node_modules/zod/v4/core/util";

export const getAllAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const getAnnouncementBannerById = asyncHandler(async (req: Request, res: Response) => {})

export const createAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const updateAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const deleteAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const getActiveAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const activateAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const deactivateAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const scheduleAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const extendAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})

export const duplicateAnnouncementBanner = asyncHandler(async (req: Request, res: Response) => {})
