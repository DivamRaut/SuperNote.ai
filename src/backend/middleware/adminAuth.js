const adminAuth = (req, res, next) => {
    // PUBLIC ACCESS - AUTHENTICATION DISABLED
    req.isAdmin = true;
    next();
};

module.exports = adminAuth;
