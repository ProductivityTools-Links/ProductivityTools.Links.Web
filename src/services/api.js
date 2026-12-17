import axios from 'axios'
import { isJwtExpired } from 'jwt-check-expiration'
import { config } from '../config.js'
import { auth } from '../Session/firebase'
import statusService from './statusService'


async function invokeCallWithToast(call, pendingMessage, successMessage) {
    const pending = pendingMessage || "Processing...";
    const success = successMessage || "Completed";
    const opId = statusService.start(pending);
    try {
        const response = await invokeCall(call);
        statusService.success(opId, success);
        return response;
    } catch (error) {
        console.error("API call error:", error);
        const errText =
            error?.response?.data?.message ||
            (typeof error?.response?.data === "string" ? error?.response?.data : null) ||
            error?.message ||
            "Request failed";
        statusService.error(opId, errText);
        throw error;
    }
}


async function getValidToken(forceRefresh = false) {
    let token = localStorage.getItem('token');
    let expired = !token;
    if (token && !forceRefresh) {
        try {
            expired = isJwtExpired(token);
        } catch (e) {
            expired = true;
        }
    }

    if ((expired || forceRefresh) && auth.currentUser) {
        token = await auth.currentUser.getIdToken(true);
        localStorage.setItem('token', token);
    }

    return token;
}

async function invokeCall(call) {
    let token = await getValidToken(false);
    const header = { headers: { Authorization: `Bearer ${token}` } };
    try {
        const response = await call(header);
        return response;
    } catch (error) {
        if (error?.response?.status === 401 && auth.currentUser) {
            const refreshedToken = await getValidToken(true);
            if (refreshedToken) {
                const retryHeader = { headers: { Authorization: `Bearer ${refreshedToken}` } };
                return await call(retryHeader);
            }
        }
        console.log("Call endpoint");
        console.log(error);
        throw error;
    }
}

async function getDate() {
    const response = await axios.get(`${config.PATH_BASE}/Date`)
    return response.data;
}

// async function getTree() {

//     let call = async (header) => {
//         //const response = await axios.post(`${config.PATH_BASE}pallet`, pallet, header)
//         const response = await axios.get(`${config.PATH_BASE}/Tree`, header)
//         return response.data;
//     }
//     return invokeCall(call);
// }

async function getTreeLinks(login, includeArchived = false) {
    console.log("getTreeLinks")
    let call = async (header) => {
        const response = await axios.post(`${config.PATH_BASE}/TreeLinks/${login}`, { includeArchived: Boolean(includeArchived) }, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Getting TreeLinks", "TreeLinks refreshed");
}

async function addNode(parentId, name) {
    let call = async (header) => {
        console.log("parentId"); console.log(parentId)
        const data = { parentId: parentId, name: name }
        const response = await axios.post(`${config.PATH_BASE}/Tree`, data, header)
    }
    return invokeCallWithToast(call, "New node requested", "New node created")
}

async function getLinks(selectedNodeId) {
    let call = async (header) => {
        console.log("getLinks")
        const response = await axios.get(`${config.PATH_BASE}/Link/${selectedNodeId}`, header);
        return response.data;
    }
    return invokeCallWithToast(call, "request links", "links returned")
}

async function updateLink(id, parentId, name, url, description, authors, type = 'Undefined') {
    console.log("updateLink")
    let call = async (header) => {
        const data = { id: id, parentId: parentId, name: name, url: url, description: description, authors: authors, type: type || 'Undefined' }
        debugger;
        const response = await axios.post(`${config.PATH_BASE}/Link`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Creating new Link", "New link created!")
}

async function moveLink(id, targetParentId) {
    let call = async (header) => {
        const data = { id: id, targetParentId: targetParentId }
        const response = await axios.post(`${config.PATH_BASE}/Relation`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Move link", "Link moved")
}

async function deleteLink(id) {
    let call = async (header) => {
        const data = { id: id }
        const response = await axios.delete(`${config.PATH_BASE}/Link`, { data: data, headers: header.headers })
        return response.data;
    }
    return invokeCallWithToast(call, "Deleting link", "Link deleted")
}

async function deleteNode(id) {
    let call = async (header) => {
        const data = { id: id }
        const response = await axios.delete(`${config.PATH_BASE}/Tree`, { data: data, headers: header.headers })
        return response.data;
    }
    return invokeCallWithToast(call, "Deleting Node", "Node deleted")
}

async function moveTreeItem(id, targetParentId) {
    let call = async (header) => {
        const data = { id: id, targetParentId: targetParentId }
        const response = await axios.post(`${config.PATH_BASE}/Relation`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Move TreeItem", "Tree item moved");
}

async function getAccounts() {
    let call = async (header) => {
        const response = await axios.get(`${config.PATH_BASE}/AccountList`, header);
        return response.data;
    }
    let r = invokeCallWithToast(call, "Getting accounts", "Accounts retrieved");
    return r;
}

async function createAccountIfNotExists() {
    let call = async (header) => {
        const response = await axios.get(`${config.PATH_BASE}/Account`, header);
        return response.data;
    }
    let r = invokeCallWithToast(call, "Creating account if not exists", "Creating account done");
    return r;
}

async function updateNode(id, name) {
    let call = async (header) => {
        const data = { id: id, name: name }
        const response = await axios.post(`${config.PATH_BASE}/Tree`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Renaming tree item", "Tree item renamed")
}

async function archiveNode(id) {
    let call = async (header) => {
        const data = { id: id }
        const response = await axios.post(`${config.PATH_BASE}/Tree/Archive`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Archiving tree item", "Tree item archived")
}

async function unarchiveNode(id) {
    let call = async (header) => {
        const data = { id: id }
        const response = await axios.post(`${config.PATH_BASE}/Tree/Unarchive`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Unarchiving tree item", "Tree item unarchived")
}

async function incrementLinkClicks(id) {
    let call = async (header) => {
        const data = { id: id }
        const response = await axios.post(`${config.PATH_BASE}/Link/Click`, data, header)
        return response.data;
    }
    return invokeCallWithToast(call, "Incrementing link clicks", "Link click recorded")
}

async function approveMcpOAuth(payload) {
    const base = String(config.PATH_BASE || '').replace(/\/+$/, '');
    let call = async (header) => {
        const response = await axios.post(`${base}/oauth/approve`, payload, header);
        return response.data;
    };
    return invokeCallWithToast(call, "Approving MCP OAuth access", "MCP access approved");
}

const service = {
    getDate,
    // getTree,
    getTreeLinks,
    addNode,
    updateNode,
    deleteNode,
    archiveNode,
    unarchiveNode,
    getLinks,
    updateLink,
    incrementLinkClicks,
    moveLink,
    deleteLink,
    moveTreeItem,
    getAccounts,
    createAccountIfNotExists,
    approveMcpOAuth
}

export default service
