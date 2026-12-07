// Photos up to 3 MB travel through server actions, whose default limit is 1 MB.
export default { experimental: { serverActions: { bodySizeLimit: "4mb" as const } } };
