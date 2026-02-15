export const getUserId = (req) => {
    if (req.session && req.session.user) return req.session.user.id;
    if (req.headers['x-user-id']) return req.headers['x-user-id'];
    return null;
}
