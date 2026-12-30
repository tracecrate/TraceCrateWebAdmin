import { resourceApi } from "./index";
import { request } from "./client";
const services = resourceApi("services");

export async function listServices() {
    const rows = [];
    let page = 1;
    while (true) {
        const result = await services.list({ page, per_page: 50 });
        rows.push(...result.data);
        if (page >= (result.last_page || 1)) return rows;
        page++;
    }
}

export async function saveSections(record, sections) {
    const response = await request(
        "/admin/services/" + record.uuid + "/sections",
        {
            method: "PUT",
            body: {
                previous: record.detail?.sections ?? null,
                detail: { sections },
            },
        },
    );
    return response.data;
}
