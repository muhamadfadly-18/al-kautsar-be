import { Request, Response } from "express";
import { desc, eq } from "drizzle-orm";
import { db } from "../db";
import {
  aboutContents,
  achievementItems,
  activityItems,
  banners,
  extracurricularGroups,
  galleryItems,
  promotions,
} from "../db/schema";

const getId = (id: string | string[]) => (Array.isArray(id) ? id[0] : id);

const isNonEmptyString = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const getLatestBanner = async () => {
  const rows = await db
    .select()
    .from(banners)
    .orderBy(desc(banners.id))
    .limit(1);
  const banner = rows[0];

  if (!banner) {
    return null;
  }

  return {
    title: banner.title,
    text: banner.text,
    image: banner.image,
    primaryLabel: banner.primaryLabel ?? "",
    primaryHref: banner.primaryHref ?? "",
    secondaryLabel: banner.secondaryLabel ?? "",
    secondaryHref: banner.secondaryHref ?? "",
  };
};

const getLatestAbout = async () => {
  const rows = await db
    .select()
    .from(aboutContents)
    .orderBy(desc(aboutContents.id))
    .limit(1);

  const about = rows[0];

  if (!about) {
    return null;
  }

  return {
    badge: about.badge,
    title: about.title,
    highlight: about.highlight,
    description: about.description,
    image: about.image,
    visionTitle: about.visionTitle,
    visionText: about.visionText,
    mottoTitle: about.mottoTitle,
    mottoItems: about.mottoItems ?? [],
    facilityTitle: about.facilityTitle,
    facilities: about.facilities ?? [],
  };
};

export const getBannerContent = async (_: Request, res: Response) => {
  try {
    const banner = await getLatestBanner();

    if (!banner) {
      return res.status(404).json({ message: "Banner belum tersedia" });
    }

    return res.json(banner);
  } catch (error) {
    console.error("GET_BANNER_CONTENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil banner" });
  }
};

export const upsertBannerContent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      text,
      image,
      primaryLabel,
      primaryHref,
      secondaryLabel,
      secondaryHref,
    } = req.body;

    if (
      !isNonEmptyString(title) ||
      !isNonEmptyString(text) ||
      !isNonEmptyString(image) ||
      !isNonEmptyString(primaryLabel) ||
      !isNonEmptyString(primaryHref) ||
      !isNonEmptyString(secondaryLabel) ||
      !isNonEmptyString(secondaryHref)
    ) {
      return res.status(400).json({
        message: "Field banner tidak lengkap",
      });
    }

    await db.insert(banners).values({
      title: title.trim(),
      text: text.trim(),
      image: image.trim(),
      primaryLabel: primaryLabel.trim(),
      primaryHref: primaryHref.trim(),
      secondaryLabel: secondaryLabel.trim(),
      secondaryHref: secondaryHref.trim(),
    });

    return res.status(201).json({
      message: "Banner berhasil disimpan",
    });
  } catch (error) {
    console.error("UPSERT_BANNER_CONTENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menyimpan banner" });
  }
};

export const getPromotions = async (_: Request, res: Response) => {
  try {
    const data = await db
      .select()
      .from(promotions)
      .orderBy(desc(promotions.createdAt));

    return res.json(data);
  } catch (error) {
    console.error("GET_PROMOTIONS_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil promotions" });
  }
};

export const createPromotion = async (req: Request, res: Response) => {
  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];

    for (const item of data) {
      const { id, title, tag, text, buttonText, detailText, image, accent } =
        item;

      if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(tag) ||
        !isNonEmptyString(text) ||
        !isNonEmptyString(buttonText) ||
        !isNonEmptyString(detailText) ||
        !isNonEmptyString(image) ||
        !isNonEmptyString(accent)
      ) {
        return res
          .status(400)
          .json({ message: "Field promotion tidak lengkap" });
      }

      await db
        .insert(promotions)
        .values({
          id: id.trim(),
          title: title.trim(),
          tag: tag.trim(),
          text: text.trim(),
          buttonText: buttonText.trim(),
          detailText: detailText.trim(),
          image: image.trim(),
          accent: accent.trim(),
        })
        .onConflictDoUpdate({
          target: promotions.id,
          set: {
            title: title.trim(),
            tag: tag.trim(),
            text: text.trim(),
            buttonText: buttonText.trim(),
            detailText: detailText.trim(),
            image: image.trim(),
            accent: accent.trim(),
          },
        });
    }
    return res.status(201).json({ message: "Promotion berhasil ditambahkan" });
  } catch (error) {
    console.error("CREATE_PROMOTION_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambah promotion" });
  }
};

export const updatePromotion = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    const { title, tag, text, buttonText, detailText, image, accent } =
      req.body;

    await db
      .update(promotions)
      .set({
        title,
        tag,
        text,
        buttonText,
        detailText,
        image,
        accent,
      })
      .where(eq(promotions.id, id));

    return res.json({ message: "Promotion berhasil diupdate" });
  } catch {
    return res.status(500).json({ message: "Gagal update promotion" });
  }
};

export const deletePromotion = async (req: Request, res: Response) => {
  const id = getId(req.params.id);
  await db.delete(promotions).where(eq(promotions.id, id));
  res.json({ message: "Promotion dihapus" });
};

export const getGallery = async (_: Request, res: Response) => {
  try {
    const data = await db
      .select()
      .from(galleryItems)
      .orderBy(desc(galleryItems.createdAt));

    return res.json(data);
  } catch (error) {
    console.error("GET_GALLERY_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil gallery" });
  }
};

export const createGalleryItem = async (req: Request, res: Response) => {
  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];
    // console.log(data)

    for (const item of data) {
      const { id, title, category, image, caption } = item;

      if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(category) ||
        !isNonEmptyString(image) ||
        !isNonEmptyString(caption)
      ) {
        return res.status(400).json({
          message: "Field gallery tidak lengkap",
        });
      }

      await db
        .insert(galleryItems)
        .values({
          id: id.trim(),
          title: title.trim(),
          category: category.trim(),
          image: image.trim(),
          caption: caption.trim(),
        })
        .onConflictDoUpdate({
          target: galleryItems.id,
          set: {
            title: title.trim(),
            category: category.trim(),
            image: image.trim(),
            caption: caption.trim(),
          },
        });
    }

    return res.status(201).json({ message: "Gallery berhasil ditambahkan" });
  } catch (error) {
    console.error("CREATE_GALLERY_ITEM_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambah gallery" });
  }
};
export const updateGallery = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    const { title, category, image, caption } = req.body;

    await db
      .update(galleryItems)
      .set({
        title,
        category,
        image,
        caption,
      })
      .where(eq(galleryItems.id, id));

    return res.json({ message: "Gallery berhasil diupdate" });
  } catch {
    return res.status(500).json({ message: "Gagal update gallery" });
  }
};

export const deleteGallery = async (req: Request, res: Response) => {
  const id = getId(req.params.id);
  await db.delete(galleryItems).where(eq(galleryItems.id, id));
  res.json({ message: "Gallery dihapus" });
};

export const getActivities = async (_: Request, res: Response) => {
  try {
    const data = await db
      .select()
      .from(activityItems)
      .orderBy(desc(activityItems.createdAt));

    return res.json(data);
  } catch (error) {
    console.error("GET_ACTIVITIES_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil activities" });
  }
};

export const createActivity = async (req: Request, res: Response) => {
  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];

    for (const item of data) {
      const { id, title, category, date, image, desc } = item;

      if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(category) ||
        !isNonEmptyString(date) ||
        !isNonEmptyString(image) ||
        !isNonEmptyString(desc)
      ) {
        return res
          .status(400)
          .json({ message: "Field activity tidak lengkap" });
      }

      await db
        .insert(activityItems)
        .values({
          id: id.trim(),
          title: title.trim(),
          category: category.trim(),
          date: date.trim(),
          image: image.trim(),
          desc: desc.trim(),
        })
        .onConflictDoUpdate({
          target: activityItems.id,
          set: {
            title: title.trim(),
            category: category.trim(),
            date: date.trim(),
            image: image.trim(),
            desc: desc.trim(),
          },
        });
    }
    return res.status(201).json({ message: "Activity berhasil ditambahkan" });
  } catch (error) {
    console.error("CREATE_ACTIVITY_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambah activity" });
  }
};
export const updateActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, category, date, image, desc } = req.body;

    await db
      .update(activityItems)
      .set({
        title,
        category,
        date,
        image,
        desc,
      })
      .where(eq(activityItems.id, id));

    return res.json({ message: "Activity berhasil diupdate" });
  } catch {
    return res.status(500).json({ message: "Gagal update activity" });
  }
};
export const deleteActivity = async (req: Request, res: Response) => {
  await db.delete(activityItems).where(eq(activityItems.id, req.params.id));
  res.json({ message: "Activity dihapus" });
};

export const getAchievements = async (_: Request, res: Response) => {
  try {
    const data = await db
      .select()
      .from(achievementItems)
      .orderBy(desc(achievementItems.createdAt));

    return res.json(data);
  } catch (error) {
    console.error("GET_ACHIEVEMENTS_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil achievements" });
  }
};

export const createAchievement = async (req: Request, res: Response) => {
  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];

    for (const item of data) {
      const { id, title, year, category, img, desc } = item;

      if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(year) ||
        !isNonEmptyString(category) ||
        !isNonEmptyString(img) ||
        !isNonEmptyString(desc)
      ) {
        return res
          .status(400)
          .json({ message: "Field achievement tidak lengkap" });
      }

      await db
        .insert(achievementItems)
        .values({
          id: id.trim(),
          title: title.trim(),
          year: year.trim(),
          category: category.trim(),
          img: img.trim(),
          desc: desc.trim(),
        })
        .onConflictDoUpdate({
          target: achievementItems.id,
          set: {
            title: title.trim(),
            year: year.trim(),
            category: category.trim(),
            img: img.trim(),
            desc: desc.trim(),
          },
        });
    }

    return res
      .status(201)
      .json({ message: "Achievement berhasil ditambahkan" });
  } catch (error) {
    console.error("CREATE_ACHIEVEMENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambah achievement" });
  }
};
export const updateAchievement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, year, category, img, desc } = req.body;

    await db
      .update(achievementItems)
      .set({
        title,
        year,
        category,
        img,
        desc,
      })
      .where(eq(achievementItems.id, id));

    return res.json({ message: "Achievement berhasil diupdate" });
  } catch {
    return res.status(500).json({ message: "Gagal update achievement" });
  }
};
export const deleteAchievement = async (req: Request, res: Response) => {
  await db
    .delete(achievementItems)
    .where(eq(achievementItems.id, req.params.id));
  res.json({ message: "Achievement dihapus" });
};

export const getAboutContent = async (_: Request, res: Response) => {
  try {
    const about = await getLatestAbout();

    if (!about) {
      return res.status(404).json({ message: "About belum tersedia" });
    }

    return res.json(about);
  } catch (error) {
    console.error("GET_ABOUT_CONTENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil about" });
  }
};

export const upsertAboutContent = async (req: Request, res: Response) => {
  try {
    const {
      badge,
      title,
      highlight,
      description,
      image,
      visionTitle,
      visionText,
      mottoTitle,
      mottoItems,
      facilityTitle,
      facilities,
    } = req.body;

    if (
      !isNonEmptyString(badge) ||
      !isNonEmptyString(title) ||
      !isNonEmptyString(highlight) ||
      !isNonEmptyString(description) ||
      !isNonEmptyString(image) ||
      !isNonEmptyString(visionTitle) ||
      !isNonEmptyString(visionText) ||
      !isNonEmptyString(mottoTitle) ||
      !isStringArray(mottoItems) ||
      !isNonEmptyString(facilityTitle) ||
      !isStringArray(facilities)
    ) {
      return res.status(400).json({
        message: "Field about tidak lengkap atau format array tidak valid",
      });
    }

    await db.insert(aboutContents).values({
      badge: badge.trim(),
      title: title.trim(),
      highlight: highlight.trim(),
      description: description.trim(),
      image: image.trim(),
      visionTitle: visionTitle.trim(),
      visionText: visionText.trim(),
      mottoTitle: mottoTitle.trim(),
      mottoItems: mottoItems.map((item) => item.trim()),
      facilityTitle: facilityTitle.trim(),
      facilities: facilities.map((item) => item.trim()),
    });

    return res.status(201).json({ message: "About berhasil disimpan" });
  } catch (error) {
    console.error("UPSERT_ABOUT_CONTENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menyimpan about" });
  }
};

export const getExtracurriculars = async (_: Request, res: Response) => {
  try {
    const data = await db
      .select()
      .from(extracurricularGroups)
      .orderBy(desc(extracurricularGroups.createdAt));

    return res.json(
      data.map((item) => ({
        ...item,
        items: item.items ?? [],
      })),
    );
  } catch (error) {
    console.error("GET_EXTRACURRICULARS_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil extracurriculars" });
  }
};

export const createExtracurricular = async (req: Request, res: Response) => {
  console.log(req.body);

  try {
    const data = Array.isArray(req.body) ? req.body : [req.body];

    for (const item of data) {
      const { id, title, icon, gradient, items } = item;

      if (
        !isNonEmptyString(id) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(icon) ||
        !isNonEmptyString(gradient) ||
        !isStringArray(items)
      ) {
        return res.status(400).json({
          message:
            "Field extracurricular tidak lengkap atau format items tidak valid",
        });
      }

      await db
        .insert(extracurricularGroups)
        .values({
          id: id.trim(),
          title: title.trim(),
          icon: icon.trim(),
          gradient: gradient.trim(),
          items: items.map((item) => item.trim()),
        })
        .onConflictDoUpdate({
          target: extracurricularGroups.id,
          set: {
            title: title.trim(),
            icon: icon.trim(),
            gradient: gradient.trim(),
            items: items.map((item) => item.trim()),
          },
        });
    }

    return res.status(201).json({
      message: "Extracurricular berhasil disimpan",
    });
  } catch (error) {
    console.error("CREATE_EXTRACURRICULAR_ERROR", error);
    return res.status(500).json({
      message: "Terjadi kesalahan saat menyimpan extracurricular",
    });
  }
};
export const updateExtracurricular = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, icon, gradient, items } = req.body;

    await db
      .update(extracurricularGroups)
      .set({
        title,
        icon,
        gradient,
        items,
      })
      .where(eq(extracurricularGroups.id, id));

    return res.json({ message: "Extracurricular berhasil diupdate" });
  } catch {
    return res.status(500).json({ message: "Gagal update extracurricular" });
  }
};
export const deleteExtracurricular = async (req: Request, res: Response) => {
  await db
    .delete(extracurricularGroups)
    .where(eq(extracurricularGroups.id, req.params.id));
  res.json({ message: "Extracurricular dihapus" });
};

export const getHomeContent = async (_: Request, res: Response) => {
  try {
    const [
      banner,
      promotionsData,
      galleryData,
      activitiesData,
      achievementsData,
      about,
      extracurricularsData,
    ] = await Promise.all([
      getLatestBanner(),
      db.select().from(promotions).orderBy(desc(promotions.createdAt)),
      db.select().from(galleryItems).orderBy(desc(galleryItems.createdAt)),
      db.select().from(activityItems).orderBy(desc(activityItems.createdAt)),
      db
        .select()
        .from(achievementItems)
        .orderBy(desc(achievementItems.createdAt)),
      getLatestAbout(),
      db
        .select()
        .from(extracurricularGroups)
        .orderBy(desc(extracurricularGroups.createdAt)),
    ]);

    return res.json({
      banner,
      promotions: promotionsData,
      gallery: galleryData,
      activities: activitiesData,
      achievements: achievementsData,
      about,
      extracurriculars: extracurricularsData.map((item) => ({
        ...item,
        items: item.items ?? [],
      })),
    });
  } catch (error) {
    console.error("GET_HOME_CONTENT_ERROR", error);
    return res
      .status(500)
      .json({ message: "Terjadi kesalahan saat mengambil home content" });
  }
};
