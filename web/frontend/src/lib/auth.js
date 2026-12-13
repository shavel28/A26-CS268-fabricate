const KEY = 'fabricate.token'
export const getToken = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const setToken = (t) => localStorage.setItem(KEY, t)
export const logout = () => { localStorage.removeItem(KEY); window.location.assign('/masuk') }
