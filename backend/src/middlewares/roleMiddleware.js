const roleMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Access forbidden: Admins only.' });
    }
    next();
};

module.exports = roleMiddleware;
