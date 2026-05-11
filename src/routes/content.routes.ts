import { Router } from "express";
import {
    createAchievement,
    createActivity,
    createExtracurricular,
    createGalleryItem,
    createPromotion,
    deleteAchievement,
    deleteActivity,
    deleteExtracurricular,
    deleteGallery,
    deletePromotion,
    getAboutContent,
    getAchievements,
    getActivities,
    getBannerContent,
    getExtracurriculars,
    getGallery,
    getHomeContent,
    getPromotions,
    updateAchievement,
    updateActivity,
    updateExtracurricular,
    updateGallery,
    updatePromotion,
    upsertAboutContent,
    upsertBannerContent
} from "../controllers/content.controller";

const router = Router();

router.get("/home", getHomeContent);

router.get("/banner", getBannerContent);
router.post("/banner", upsertBannerContent);

router.get("/promotions", getPromotions);
router.post("/promotions", createPromotion);
router.put("/promotions/:id", updatePromotion);
router.delete("/promotions/:id", deletePromotion);


router.get("/gallery", getGallery);
router.post("/gallery", createGalleryItem);
router.put("/gallery/:id", updateGallery);
router.delete("/gallery/:id", deleteGallery);

router.get("/activities", getActivities);
router.post("/activities", createActivity);
router.put("/activities/:id", updateActivity);
router.delete("/activities/:id", deleteActivity);

router.get("/achievements", getAchievements);
router.post("/achievements", createAchievement);
router.put("/achievements/:id", updateAchievement);
router.delete("/achievements/:id", deleteAchievement);

router.get("/about", getAboutContent);
router.post("/about", upsertAboutContent);

router.get("/extracurriculars", getExtracurriculars);
router.post("/extracurriculars", createExtracurricular);
router.put("/extracurriculars/:id", updateExtracurricular);
router.delete("/extracurriculars/:id", deleteExtracurricular);

export default router;
