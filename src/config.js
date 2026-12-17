const dev = {
    PATH_BASE: 'http://127.0.0.1:5000'
}

const prd = {
    //PATH_BASE: 'https://links-api.productivitytools.top'
    PATH_BASE: 'https://links-api.productivitytools.top/'
}

//export const config=prd;
export const config = process.env.NODE_ENV === 'development' ? prd : prd;

export function getMcpServerUrl() {
    const base = String(config.PATH_BASE || '').replace(/\/+$/, '');
    return `${base}/mcp`;
}
