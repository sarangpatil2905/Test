import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

    const [signInEmail, setSignInEmail] = useState("");
    const [signInPassword, setSignInPassword] = useState("");

    const [signUpName, setSignUpName] = useState("");
    const [signUpEmail, setSignUpEmail] = useState("");
    const [signUpPassword, setSignUpPassword] = useState("");

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [generatedOtp, setGeneratedOtp] = useState("");

    // LOGIN
    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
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

    // SIGNUP → OTP → DASHBOARD
    const generateOTP = () =>
        Math.floor(100000 + Math.random() * 900000).toString();

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // If OTP already sent, verify it
            if (otpSent) {
                if (otp !== generatedOtp) {
                    toast.error("Invalid OTP. Try again!");
                    return;
                }
                toast.success("OTP verified! Account created.");
                // TODO: call actual signup API to save user
                navigate("/dashboard");
            } else {
                // Generate OTP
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
            }
        } catch (err: any) {
            toast.error("Network error: " + (err.message || "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen flex items-center justify-center relative overflow-hidden">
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
                            <TabsList className="grid w-full grid-cols-2 gap-2">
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
                            </TabsList>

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
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Auth;
