const { prisma } = require("../../../db");

class CrmService {
  // =====================================================
  // COMPANIES (ACCOUNTS)
  // =====================================================

  async getCompanies({ search, ownerId } = {}) {
    const where = {};
    if (ownerId) where.owner_id = Number(ownerId);
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { domain: { contains: search, mode: "insensitive" } },
        { industry: { contains: search, mode: "insensitive" } },
      ];
    }

    const companies = await prisma.crm_companies.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: {
          select: {
            contacts: true,
            deals: true,
            projects: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return companies;
  }

  async getCompanyById(id) {
    const company = await prisma.crm_companies.findUnique({
      where: { id: Number(id) },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        contacts: { orderBy: { created_at: "desc" } },
        deals: {
          include: { stage: true },
          orderBy: { created_at: "desc" },
        },
        projects: {
          select: { id: true, name: true, project_id: true, progress: true },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!company) {
      const err = new Error("Company not found");
      err.status = 404;
      throw err;
    }

    return company;
  }

  async createCompany(data, ownerId) {
    return prisma.crm_companies.create({
      data: {
        name: data.name,
        domain: data.domain || null,
        industry: data.industry || null,
        address: data.address || null,
        phone: data.phone || null,
        website: data.website || null,
        owner_id: ownerId ? Number(ownerId) : null,
      },
    });
  }

  async updateCompany(id, data) {
    return prisma.crm_companies.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
        domain: data.domain,
        industry: data.industry,
        address: data.address,
        phone: data.phone,
        website: data.website,
        owner_id: data.owner_id ? Number(data.owner_id) : undefined,
      },
    });
  }

  async deleteCompany(id) {
    return prisma.crm_companies.delete({
      where: { id: Number(id) },
    });
  }

  // =====================================================
  // CONTACTS (PEOPLE)
  // =====================================================

  async getContacts({ companyId, search } = {}) {
    const where = {};
    if (companyId) where.company_id = Number(companyId);
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { job_title: { contains: search, mode: "insensitive" } },
      ];
    }

    return prisma.crm_contacts.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
      },
      orderBy: { created_at: "desc" },
    });
  }

  async getContactById(id) {
    const contact = await prisma.crm_contacts.findUnique({
      where: { id: Number(id) },
      include: {
        company: true,
        deals: { include: { stage: true } },
        activities: {
          include: {
            user: { select: { id: true, name: true, avatar_url: true } },
          },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!contact) {
      const err = new Error("Contact not found");
      err.status = 404;
      throw err;
    }

    return contact;
  }

  async createContact(data) {
    return prisma.crm_contacts.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        job_title: data.job_title || null,
        avatar_url: data.avatar_url || null,
        company_id: data.company_id ? Number(data.company_id) : null,
      },
    });
  }

  async updateContact(id, data) {
    return prisma.crm_contacts.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        job_title: data.job_title,
        avatar_url: data.avatar_url,
        company_id:
          data.company_id !== undefined
            ? data.company_id
              ? Number(data.company_id)
              : null
            : undefined,
      },
    });
  }

  async deleteContact(id) {
    return prisma.crm_contacts.delete({
      where: { id: Number(id) },
    });
  }

  // =====================================================
  // PIPELINE STAGES & DEALS (OPPORTUNITIES)
  // =====================================================

  async getPipelineStages() {
    const stages = await prisma.crm_pipeline_stages.findMany({
      orderBy: { position: "asc" },
      include: {
        deals: {
          include: {
            company: { select: { id: true, name: true } },
            contact: { select: { id: true, name: true, email: true } },
            owner: { select: { id: true, name: true, avatar_url: true } },
          },
          orderBy: { created_at: "desc" },
        },
      },
    });

    return stages.map((stage) => {
      const totalValue = stage.deals.reduce(
        (sum, deal) => sum + Number(deal.value || 0),
        0,
      );
      return {
        ...stage,
        totalValue,
        dealCount: stage.deals.length,
      };
    });
  }

  async getDeals({ stageId, companyId, search } = {}) {
    const where = {};
    if (stageId) where.stage_id = Number(stageId);
    if (companyId) where.company_id = Number(companyId);
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    return prisma.crm_deals.findMany({
      where,
      include: {
        stage: true,
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, name: true, email: true } },
        owner: { select: { id: true, name: true, avatar_url: true } },
      },
      orderBy: { created_at: "desc" },
    });
  }

  async getDealById(id) {
    const deal = await prisma.crm_deals.findUnique({
      where: { id: Number(id) },
      include: {
        stage: true,
        company: true,
        contact: true,
        owner: { select: { id: true, name: true, email: true, avatar_url: true } },
        activities: {
          include: {
            user: { select: { id: true, name: true, avatar_url: true } },
          },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!deal) {
      const err = new Error("Deal not found");
      err.status = 404;
      throw err;
    }

    return deal;
  }

  async createDeal(data, ownerId) {
    const deal = await prisma.crm_deals.create({
      data: {
        title: data.title,
        value: data.value ? Number(data.value) : 0,
        currency: data.currency || "USD",
        stage_id: Number(data.stage_id),
        company_id: data.company_id ? Number(data.company_id) : null,
        contact_id: data.contact_id ? Number(data.contact_id) : null,
        owner_id: ownerId ? Number(ownerId) : null,
        close_date: data.close_date ? new Date(data.close_date) : null,
      },
      include: {
        stage: true,
        company: true,
      },
    });

    // Record creation activity
    if (ownerId) {
      await prisma.crm_activities.create({
        data: {
          user_id: Number(ownerId),
          type: "note",
          content: `Created deal "${deal.title}" in stage "${deal.stage?.name || "Pipeline"}"`,
          deal_id: deal.id,
          company_id: deal.company_id,
        },
      });
    }

    return deal;
  }

  async updateDeal(id, data) {
    return prisma.crm_deals.update({
      where: { id: Number(id) },
      data: {
        title: data.title,
        value: data.value !== undefined ? Number(data.value) : undefined,
        currency: data.currency,
        stage_id: data.stage_id ? Number(data.stage_id) : undefined,
        company_id:
          data.company_id !== undefined
            ? data.company_id
              ? Number(data.company_id)
              : null
            : undefined,
        contact_id:
          data.contact_id !== undefined
            ? data.contact_id
              ? Number(data.contact_id)
              : null
            : undefined,
        owner_id:
          data.owner_id !== undefined
            ? data.owner_id
              ? Number(data.owner_id)
              : null
            : undefined,
        close_date:
          data.close_date !== undefined
            ? data.close_date
              ? new Date(data.close_date)
              : null
            : undefined,
      },
      include: {
        stage: true,
        company: true,
        contact: true,
      },
    });
  }

  async updateDealStage(id, stageId, userId) {
    const existing = await prisma.crm_deals.findUnique({
      where: { id: Number(id) },
      include: { stage: true },
    });

    if (!existing) {
      const err = new Error("Deal not found");
      err.status = 404;
      throw err;
    }

    const updated = await prisma.crm_deals.update({
      where: { id: Number(id) },
      data: { stage_id: Number(stageId) },
      include: { stage: true, company: true },
    });

    // Automatically record status change activity
    if (userId) {
      await prisma.crm_activities.create({
        data: {
          user_id: Number(userId),
          type: "status_change",
          content: `Moved deal stage from "${existing.stage.name}" to "${updated.stage.name}"`,
          deal_id: updated.id,
          company_id: updated.company_id,
        },
      });
    }

    return updated;
  }

  async deleteDeal(id) {
    return prisma.crm_deals.delete({
      where: { id: Number(id) },
    });
  }

  // =====================================================
  // CRM ACTIVITIES & AUDIT STREAM
  // =====================================================

  async getActivities({
    dealId,
    contactId,
    taskId,
    projectId,
    limit = 50,
  } = {}) {
    const where = {};
    if (dealId) where.deal_id = Number(dealId);
    if (contactId) where.contact_id = Number(contactId);
    if (taskId) where.task_id = Number(taskId);
    if (projectId) where.project_id = Number(projectId);

    const activities = await prisma.crm_activities.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            avatar_url: true,
          },
        },
        deal: {
          select: {
            id: true,
            title: true,
            company: { select: { id: true, name: true } },
          },
        },
        contact: {
          select: {
            id: true,
            name: true,
            company: { select: { id: true, name: true } },
          },
        },
        task: { select: { id: true, title: true, task_number: true } },
        project: { select: { id: true, name: true, project_id: true } },
      },
      orderBy: { created_at: "desc" },
      take: Number(limit) || 50,
    });

    return activities.map((act) => ({
      id: String(act.id),
      userName: act.user?.name || "Team Member",
      userRole: act.user?.role || "Staff",
      avatar: act.user?.avatar_url || (act.user?.name ? act.user.name.charAt(0) : "U"),
      action: act.content,
      actionType: act.type === "note" ? "comment" : act.type === "task_update" ? "update" : act.type,
      createdAt: act.created_at,
      deal: act.deal,
      contact: act.contact,
      company: act.deal?.company || act.contact?.company || null,
      task: act.task,
      project: act.project,
    }));
  }

  async createActivity({
    userId,
    type = "note",
    content,
    dealId,
    companyId,
    contactId,
    taskId,
    projectId,
  }) {
    if (!content || !content.trim()) {
      const err = new Error("Activity content cannot be empty");
      err.status = 400;
      throw err;
    }

    return prisma.crm_activities.create({
      data: {
        user_id: Number(userId),
        type,
        content: content.trim(),
        deal_id: dealId ? Number(dealId) : null,
        company_id: companyId ? Number(companyId) : null,
        contact_id: contactId ? Number(contactId) : null,
        task_id: taskId ? Number(taskId) : null,
        project_id: projectId ? Number(projectId) : null,
      },
      include: {
        user: { select: { id: true, name: true, role: true, avatar_url: true } },
      },
    });
  }
}

module.exports = new CrmService();
