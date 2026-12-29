import CatchError from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";

const normalizePermission = (key: string): string => {
  return key.trim().toLowerCase();
};

export function requiredPermissions(...requiredPermissions: string[]) {
  return CatchError(async (req, _res, next) => {
    if (!req.user) {
      throw new AppError("ابتدا وارد حساب کاربری شوید", 401);
    }

    // Admin has full access
    if (req.user.role === "admin") {
      return next();
    }

    const userPermissions = req.user.permissions as {
      key: string;
      isActive: boolean;
    }[];

    const activePermissionKeys = new Set(
      (userPermissions ?? [])
        .filter((permission) => permission.isActive)
        .map((permission) => normalizePermission(permission.key)),
    );

    const hasPermission = requiredPermissions.some((permission) =>
      activePermissionKeys.has(normalizePermission(permission)),
    );

    if (!hasPermission) {
      throw new AppError("شما اجازه انجام این عملیات را ندارید", 403);
    }

    return next();
  });
}
