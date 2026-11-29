const { prisma } = require("../../../../db");

function normalizeDomain(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, "")
    .toLowerCase();
}

exports.getPublishingWebsites = async () => {
  const websiteRecords = await prisma.cmsWebsite.findMany({
    where: {
      domain: { contains: "obrive.com", mode: "insensitive" },
    },
    orderBy: { name: "asc" },
  });
  const websites = websiteRecords.filter(
    (website) => normalizeDomain(website.domain) === "obrive.com"
  );
  const websiteIds = websites.map((website) => website.id);

  const destinationCounts = websiteIds.length
    ? await prisma.cmsBlogDestination.groupBy({
        by: ["websiteId", "status"],
        where: { websiteId: { in: websiteIds } },
        _count: { _all: true },
      })
    : [];

  return websites.map((website) => {
    const counts = destinationCounts.filter(
      (item) => item.websiteId === website.id
    );
    const countForStatus = (status) =>
      counts.find((item) => item.status === status)?._count._all || 0;

    return {
      ...website,
      stats: {
        live: countForStatus("PUBLISHED"),
        draft: countForStatus("DRAFT"),
        scheduled: countForStatus("SCHEDULED"),
      },
    };
  });
};
