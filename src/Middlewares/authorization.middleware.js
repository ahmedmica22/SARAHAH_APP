export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
//    check if user is authenticated and has a role
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // check if user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
};