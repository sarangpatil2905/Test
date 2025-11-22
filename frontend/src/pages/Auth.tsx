import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";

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

    // LOGIN
    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);


    };

    // SIGNUP → OTP → DASHBOARD
    // Utility to generate 6-digit OTP
    const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleSignUp = async (e: React.FormEvent) => {
        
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
                            <div className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#6CCFF6]"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-[#06D6A0]"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-[#EF476F]"></span>
                            </div>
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

                            {/* 🟢 SIGN IN */}
                            <TabsContent value="signin" className="min-h-60">
                                <form onSubmit={handleSignIn} className="space-y-4 flex flex-col justify-between">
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

                            {/* 🟡 SIGN UP WITH OTP */}
                            <TabsContent value="signup" className="min-h-60">
                                <form onSubmit={handleSignUp} className="space-y-4 flex flex-col justify-between">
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
