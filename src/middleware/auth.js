// Require user to be logged in
export const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
            return res.status(401).json({
                success: false,
                message: "Please login to continue"
            });
        }
        return res.redirect("/login");
    }
    next();
};

// Require admin role
export const requireAdmin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
            return res.status(401).json({ success: false, message: "Please login" });
        }
        return res.redirect("/login");
    }

    if (req.session.user.role !== 'admin') {
        if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
            return res.status(403).json({ success: false, message: "Access denied. Admin only." });
        }
        return res.status(403).render('error', { message: "Access denied. Admin only." });
    }
    next();
};

// Require seller role
export const requireSeller = (req, res, next) => {
    if (!req.session || !req.session.user) {
        if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
            return res.status(401).json({ success: false, message: "Please login" });
        }
        return res.redirect("/login");
    }


    if (req.session.user.role !== 'seller') {
        if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
            return res.status(403).json({ success: false, message: "Access denied. Seller privileges required." });
        }
        return res.status(403).render('error', { message: "Access denied. Seller privileges required." });
    }
    next();
};






// General Role Middleware (admin + seller)
export const requireRole = (roles = []) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.redirect('/login');
        }

        // normalize role (VERY IMPORTANT)
        const userRole = String(req.session.user.role || '').toLowerCase();
        const allowedRoles = roles.map(r => r.toLowerCase());

        if (!allowedRoles.includes(userRole)) {
            return res.redirect('/shop');
        }

        next();
    };
};
