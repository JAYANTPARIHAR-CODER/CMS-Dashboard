const { prisma } = require("../../../db");
const SAFE_PROFILE_SELECT = {
  id: true,
  userid: true,
  email: true,
  name: true,
  role: true,
  department: true,
  job_title: true,
  phone_number: true,
  avatar_url: true,
  biography: true,
  join_date: true,
  date_of_birth: true,
  status: true,
  is_active: true,
  created_at: true,
};

class ProfileService {
  async getProfileById(id) {
    const profile = await prisma.users.findUnique({
      where: { id: Number(id) },
      select: SAFE_PROFILE_SELECT,
    });

    if (!profile) {
      const err = new Error("Profile not found");
      err.status = 404;
      throw err;
    }

    return profile;
  }

  async updateProfileById(id, data) {
    const userId = Number(id);
    const existing = await prisma.users.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      const err = new Error("Profile not found");
      err.status = 404;
      throw err;
    }

    // 1. Safely handle the phone number conversion if provided in data
    let formattedPhoneNumber = existing.phone_number;
    if (data.phoneNumber !== undefined && data.phoneNumber !== null) {
      formattedPhoneNumber = String(data.phoneNumber);
    }

    return prisma.users.update({
      where: { id: userId },
      data: {
        name:
          data.fullName && String(data.fullName).trim()
            ? String(data.fullName).trim()
            : existing.name,
        email:
          data.email && String(data.email).trim()
            ? String(data.email).trim()
            : existing.email,
        department:
          data.department !== undefined &&
          data.department !== null &&
          String(data.department).trim() !== ""
            ? data.department
            : existing.department,
        job_title:
          data.jobTitle !== undefined &&
          data.jobTitle !== null &&
          String(data.jobTitle).trim() !== ""
            ? data.jobTitle
            : existing.job_title,
        phone_number: formattedPhoneNumber,
        join_date:
          data.joinDate && !Number.isNaN(new Date(data.joinDate).getTime())
            ? new Date(data.joinDate)
            : existing.join_date,
        biography:
          data.biography !== undefined ? data.biography : existing.biography,
        // ponytail: store base64/url directly in db, move to s3 when db size matters
        avatar_url: data.avatar_url ?? data.avatar ?? existing.avatar_url,
      },
      select: SAFE_PROFILE_SELECT,
    });
  }
}

module.exports = new ProfileService();
