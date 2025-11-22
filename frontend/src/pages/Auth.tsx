import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "@/components/style.css";

import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const Auth = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Sign in
    const [signInEmail, setSignInEmail] = useState("");
    const [signInPassword, setSignInPassword] = useState("");

    // Sign up
    const [signUpName, setSignUpName] = useState("");
    const [signUpEmail, setSignUpEmail] = useState("");
    const [signUpPassword, setSignUpPassword] = useState("");
    const [signUpConfirmPassword, setSignUpConfirmPassword] = useState("");

    // Forgot password
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotOtpSent, setForgotOtpSent] = useState(false);
    const [forgotGeneratedOtp, setForgotGeneratedOtp] = useState("");
    const [forgotOtp, setForgotOtp] = useState("");
    const [forgotNewPassword, setForgotNewPassword] = useState("");
    const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");

    // General OTP used for signup
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [generatedOtp, setGeneratedOtp] = useState("");

    // LOGIN
    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        navigate("/dashboard");
        try {
            const res = await fetch(`${BASE_URL}/api/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: signInEmail, password: signInPassword }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Login failed");
            toast.success("Logged in successfully!");
            navigate("/dashboard");
        } catch (err: any) {
            toast.error("Network error: " + (err.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    // Utility OTP generator
    const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

    //
    // SIGN UP flow:
    // 1) If OTP not sent: validate name/email/password match → send OTP to email
    // 2) If OTP sent: verify OTP and then call signup API (TODO)
    //
    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // If OTP already sent → verify only
            if (otpSent) {
                if (otp.trim() !== generatedOtp.trim()) {
                    toast.error("Invalid OTP. Try again!");
                    return;
                }

                // Ensure passwords still match before finalizing
                if (signUpPassword !== signUpConfirmPassword) {
                    toast.error("Passwords do not match. Please re-enter.");
                    return;
                }

                // TODO: Replace with actual signup API call to create user in DB
                // Example:
                // await fetch(`${BASE_URL}/api/signup`, { method: 'POST', headers: {...}, body: JSON.stringify({ name: signUpName, email: signUpEmail, password: signUpPassword }) })

                toast.success("OTP verified! Account created.");
                navigate("/dashboard");
                return;
            }

            // If OTP NOT sent → validate inputs and send OTP
            if (signUpPassword !== signUpConfirmPassword) {
                toast.error("Passwords do not match. Fix before sending OTP.");
                return;
            }

            const newOtp = generateOTP();
            setGeneratedOtp(newOtp);

            const res = await fetch(`${BASE_URL}/api/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: signUpName,
                    email: signUpEmail,
                    otp: newOtp,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to send OTP");

            toast.success("OTP sent to your email!");
            setOtpSent(true);
        } catch (err: any) {
            toast.error("Network error: " + (err.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    //
    // FORGOT PASSWORD flow:
    // Steps:
    // 1) User enters email → Send reset OTP (forgotOtpSent false → true)
    // 2) User enters OTP → verify (client check against forgotGeneratedOtp)
    // 3) If verified → show new password + confirm → call reset API
    //
    const handleForgotSendOtp = async (e?: React.FormEvent) => {
        e?.preventDefault();
        setLoading(true);

        try {
            // generate otp and send
            const newOtp = generateOTP();
            setForgotGeneratedOtp(newOtp);

            const res = await fetch(`${BASE_URL}/api/send-reset-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: forgotEmail,
                    otp: newOtp,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to send reset OTP");

            toast.success("Reset OTP sent to your email!");
            setForgotOtpSent(true);
        } catch (err: any) {
            toast.error("Network error: " + (err.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    const handleForgotVerifyAndReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Verify OTP first
            if (forgotOtp.trim() !== forgotGeneratedOtp.trim()) {
                toast.error("Invalid OTP. Try again!");
                setLoading(false);
                return;
            }

            // Check password match
            if (forgotNewPassword !== forgotConfirmPassword) {
                toast.error("Passwords do not match. Please re-enter.");
                setLoading(false);
                return;
            }

            // Call reset password API (replace endpoint as needed)
            const res = await fetch(`${BASE_URL}/api/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: forgotEmail,
                    newPassword: forgotNewPassword,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to reset password");

            toast.success("Password reset successful! You can now sign in.");
            // Reset forgot password state
            setForgotOtpSent(false);
            setForgotGeneratedOtp("");
            setForgotOtp("");
            setForgotNewPassword("");
            setForgotConfirmPassword("");
            navigate("/"); // or navigate to signin; user can switch tab
        } catch (err: any) {
            toast.error("Network error: " + (err.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center relative overflow-hidden">


            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((num) => (
                <div className={`dumy${num} dumy`} key={num}>
                    <div className="cuboid">
                        <div className="face front"></div>
                        <div className="face back"></div>
                        <div className="face right"></div>
                        <div className="face left"></div>
                        <div className="face top"></div>
                        <div className="face bottom"></div>
                    </div>
                </div>
            ))}


            <div className="w-full max-w-md z-20">
                <Button variant="ghost" className="mb-4" onClick={() => navigate("/")}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Button>

                <Card className="border border-gray-400 shadow-lg bg-white">
                    <CardHeader className="text-center">
                        <div className="mx-auto w-12 h-12 rounded-xl flex flex-col items-center justify-center">
                            <span className="mt-3 font-semibold text-2xl">StockMaster</span>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <Tabs defaultValue="signin" className="w-full">
                            <TabsList className="grid w-full grid-cols-3 gap-2">
                                <TabsTrigger
                                    value="signin"
                                    className="data-[state=active]:bg-[#252525] data-[state=active]:text-white text-black border border-gray-400"
                                >
                                    Sign In
                                </TabsTrigger>
                                <TabsTrigger
                                    value="signup"
                                    className="data-[state=active]:bg-[#252525] data-[state=active]:text-white text-black border border-gray-400"
                                >
                                    Sign Up
                                </TabsTrigger>
                                <TabsTrigger
                                    value="forgot"
                                    className="data-[state=active]:bg-[#252525] data-[state=active]:text-white text-black border border-gray-400"
                                >
                                    Forgot
                                </TabsTrigger>
                            </TabsList>

                            {/* SIGN IN */}
                            <TabsContent value="signin" className="min-h-60">
                                <form
                                    onSubmit={handleSignIn}
                                    className="space-y-4 flex flex-col justify-between"
                                >
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Email</Label>
                                            <Input
                                                type="email"
                                                placeholder="you@example.com"
                                                value={signInEmail}
                                                onChange={(e) => setSignInEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Password</Label>
                                            <Input
                                                type="password"
                                                placeholder="••••••••"
                                                value={signInPassword}
                                                onChange={(e) => setSignInPassword(e.target.value)}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-[#252525] text-white"
                                        disabled={loading}
                                    >
                                        {loading ? "Signing in..." : "Sign In"}
                                    </Button>
                                </form>
                            </TabsContent>

                            {/* SIGN UP */}
                            <TabsContent value="signup" className="min-h-60">
                                <form
                                    onSubmit={handleSignUp}
                                    className="space-y-4 flex flex-col justify-between"
                                >
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Full Name</Label>
                                            <Input
                                                type="text"
                                                placeholder="John Doe"
                                                value={signUpName}
                                                onChange={(e) => setSignUpName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Email</Label>
                                            <Input
                                                type="email"
                                                placeholder="you@example.com"
                                                value={signUpEmail}
                                                onChange={(e) => setSignUpEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Password</Label>
                                            <Input
                                                type="password"
                                                placeholder="••••••••"
                                                value={signUpPassword}
                                                onChange={(e) => setSignUpPassword(e.target.value)}
                                                required
                                                minLength={6}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Confirm Password</Label>
                                            <Input
                                                type="password"
                                                placeholder="Re-enter password"
                                                value={signUpConfirmPassword}
                                                onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                                                required
                                                minLength={6}
                                            />
                                        </div>

                                        {otpSent && (
                                            <div className="space-y-2">
                                                <Label>Enter OTP</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Enter OTP"
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value)}
                                                    required
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-[#252525] text-white"
                                        disabled={loading}
                                    >
                                        {loading
                                            ? otpSent
                                                ? "Verifying..."
                                                : "Sending OTP..."
                                            : otpSent
                                                ? "Verify OTP →"
                                                : "Send OTP"}
                                    </Button>
                                </form>
                            </TabsContent>

                            {/* FORGOT PASSWORD */}
                            <TabsContent value="forgot" className="min-h-60">
                                {/* Step 1: send OTP */}
                                {!forgotOtpSent ? (
                                    <form onSubmit={handleForgotSendOtp} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Enter your registered email</Label>
                                            <Input
                                                type="email"
                                                placeholder="you@example.com"
                                                value={forgotEmail}
                                                onChange={(e) => setForgotEmail(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full bg-[#252525] text-white"
                                            disabled={loading}
                                        >
                                            {loading ? "Sending OTP..." : "Send OTP"}
                                        </Button>
                                    </form>
                                ) : (
                                    // Step 2 & 3: verify OTP and reset password
                                    <form onSubmit={handleForgotVerifyAndReset} className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Enter OTP</Label>
                                            <Input
                                                type="text"
                                                placeholder="Enter OTP"
                                                value={forgotOtp}
                                                onChange={(e) => setForgotOtp(e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label>New Password</Label>
                                            <Input
                                                type="password"
                                                placeholder="New password"
                                                value={forgotNewPassword}
                                                onChange={(e) => setForgotNewPassword(e.target.value)}
                                                required
                                                minLength={6}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Confirm New Password</Label>
                                            <Input
                                                type="password"
                                                placeholder="Re-enter new password"
                                                value={forgotConfirmPassword}
                                                onChange={(e) => setForgotConfirmPassword(e.target.value)}
                                                required
                                                minLength={6}
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full bg-[#252525] text-white"
                                            disabled={loading}
                                        >
                                            {loading ? "Resetting..." : "Reset Password"}
                                        </Button>
                                    </form>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div >
    );
};

export default Auth;
