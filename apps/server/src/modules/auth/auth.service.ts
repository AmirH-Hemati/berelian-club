import UserModel from "../../models/user.model.js";
import { AppError } from "../../utils/AppError.js";
import type { TokenService } from "../token/TokenService.js";
import type { OtpService } from "../verification/verification.service.js";
import type { updateMeTypes } from "@repo/schema";
export class AuthService {
  constructor(
    private readonly otpService: OtpService,
    private readonly tokenService: TokenService,
  ) {}

  async sendOtp(phoneNumber: string) {
    const user = await UserModel.findOne({ phoneNumber });

    if (!user) {
      throw new AppError("حساب کاربری متناسب با شماره موبایل موجود نیست", 404);
    }

    await this.otpService.checkActiveOtp(phoneNumber);

    const { verificationCode, expiresAt } =
      await this.otpService.createOtp(phoneNumber);

    return { verificationCode, expiresAt };
  }

  async verifyOtp(phoneNumber: string, otp: string) {
    const user = await UserModel.findOne({ phoneNumber });
    if (!user) {
      throw new AppError("حساب کاربری متناسب با شماره موبایل موجود نیست", 404);
    }

    await this.otpService.verifyOtp(phoneNumber, otp);
    const token = this.tokenService.generateToken(user._id.toString());

    return { user, token };
  }

  async updateMe(
    userId: string,
    data: Partial<updateMeTypes & { photo: string }>,
  ) {
    const user = await UserModel.findByIdAndUpdate(
      userId,
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select("-password");

    if (!user) {
      throw new AppError("کاربری یافت نشد", 404);
    }

    return user;
  }
}
