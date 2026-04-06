import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { 
  Shield, 
  MapPin, 
  Bell, 
  Battery, 
  Smartphone, 
  Menu, 
  X, 
  ChevronRight, 
  Send,
  Phone,
  Mail,
  Instagram,
  Twitter,
  Facebook,
  User,
  ShoppingBag,
  Loader2,
  Zap,
  Activity,
  Globe,
  Lock,
  AlertTriangle,
  RefreshCw,
  Settings,
  Monitor
} from "lucide-react";
import { useState, useEffect, useRef, FormEvent, useMemo } from "react";
import { Sun, Moon } from "lucide-react";
import Antigravity from "./components/Antigravity";
import { Ring3D } from "./components/Ring3D";
import { LottieAnimation } from "./components/LottieAnimation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// --- Components ---

const MagneticButton = ({ children, className, onClick, disabled }: { children: React.ReactNode, className?: string, onClick?: () => void, disabled?: boolean }) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<{ x: number, y: number, id: number }[]>([]);

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = btn.getBoundingClientRect();
      const x = clientX - (left + width / 2);
      const y = clientY - (top + height / 2);
      
      gsap.to(btn, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: "power2.out"
      });
    };

    const handleMouseLeave = () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.3,
        ease: "elastic.out(1, 0.3)"
      });
    };

    btn.addEventListener("mousemove", handleMouseMove);
    btn.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      btn.removeEventListener("mousemove", handleMouseMove);
      btn.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  const createRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    if (onClick) onClick();
  };

  return (
    <button 
      ref={btnRef} 
      onClick={createRipple} 
      disabled={disabled}
      className={`btn-magnetic relative group overflow-hidden transition-all duration-300 hover:scale-[1.05] active:scale-[0.98] ${className}`}
    >
      <span className="relative z-10">{children}</span>
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{
              position: "absolute",
              left: ripple.x,
              top: ripple.y,
              width: "20px",
              height: "20px",
              backgroundColor: "rgba(255, 255, 255, 0.3)",
              borderRadius: "50%",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          />
        ))}
      </AnimatePresence>
    </button>
  );
};

const EmergencySOSTrackingDemo = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [sosStep, setSosStep] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [inputError, setInputError] = useState(false);
  const [showLocationGuide, setShowLocationGuide] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<PermissionState | "unknown">("unknown");

  useEffect(() => {
    setIsValid(phoneNumber.length >= 10 && /^\d+$/.test(phoneNumber));
    if (phoneNumber.length > 0) setInputError(false);
  }, [phoneNumber]);

  useEffect(() => {
    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "geolocation" as PermissionName }).then((result) => {
        setPermissionStatus(result.state);
        result.onchange = () => setPermissionStatus(result.state);
      });
    }
  }, []);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 5));
  };

  const [watchId, setWatchId] = useState<number | null>(null);

  const handleActivateSOS = () => {
    if (!phoneNumber) {
      setError("Emergency contact number is required.");
      setInputError(true);
      setTimeout(() => setInputError(false), 500);
      return;
    }
    
    if (!isValid) {
      setError("Please enter a valid 10-digit emergency contact number.");
      setInputError(true);
      setTimeout(() => setInputError(false), 500);
      return;
    }

    setIsFlashActive(true);
    setIsLoading(true);
    setIsMapLoading(true);
    setError(null);
    setSuccessMessage(null);
    setLocation(null);
    setSosStep(1); // Step 1: Alert Triggered (Red Glow)
    setIsShaking(true);
    setLogs([]);
    addLog("SOS Protocol Initiated...");

    // Screen shake effect
    setTimeout(() => setIsShaking(false), 500);

    // Step 2: Fetch user location
    if ("geolocation" in navigator) {
      addLog("Requesting GPS authorization...");
      
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          addLog("GPS Authorization Granted.");
          
          // Step 3: GPS Connecting (Visual delay for "Satellite Lock")
          if (sosStep < 2) {
            setSosStep(2);
            addLog("Initializing satellite lock...");
          }
          
          // Step 4: Display live map (as soon as we have first location)
          if (!location) {
            setLocation({ lat: latitude, lng: longitude });
            addLog(`Location locked: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
            addLog("Establishing secure uplink...");
            
            // Step 5: Twilio direct POST via frontend
            const params = new URLSearchParams();
            let parsedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
            params.append('To', parsedPhone);
            params.append('MessagingServiceSid', 'MG1aaa2c03fc79e9486776f9509248ba36');
            params.append('Body', 
              `🚨 EMERGENCY ALERT!\nMujhe turant madad chahiye.\n📍 Location: https://maps.google.com/?q=${latitude},${longitude}\n🕐 Time: ${new Date().toLocaleString()}`
            );

            fetch('https://api.twilio.com/2010-04-01/Accounts/AC17a8abaff80daf2534c70710c3d05b80/Messages.json', {
              method: 'POST',
              headers: {
                'Authorization': 'Basic ' + btoa('AC17a8abaff80daf2534c70710c3d05b80:88eddefa8f6cd9ba4eae21b996d871a5'),
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: params
            })
              .then(res => res.json().then(data => ({ ok: res.ok, data })))
              .then(({ ok, data }) => {
                if (ok && !data.error_code) {
                  setSosStep(3);
                  setIsLoading(false);
                  setSuccessMessage(`Emergency alert sent successfully to ${phoneNumber}.`);
                  addLog("SOS successfully transmitted to emergency services.");
                } else {
                  throw new Error(data.error || "Failed to trigger SOS message via Twilio.");
                }
              })
              .catch((err) => {
                console.error("SOS Trigger Error:", err);
                setError("Failed to send emergency alert: " + (err.message || "Network error") + ". Please try again.");
                setIsLoading(false);
                setIsFlashActive(false);
                setSosStep(0);
                addLog("ERROR: " + (err.message || "Network Error").toUpperCase());
                navigator.geolocation.clearWatch(id);
                setWatchId(null);
              });
          } else {
            // Update location if it changes
            setLocation({ lat: latitude, lng: longitude });
          }
        },
        (err) => {
          console.error(err);
          let errorMsg = "Failed to fetch location.";
          if (err.code === err.PERMISSION_DENIED) {
            errorMsg = "Location access is required. Please enable it.";
            setShowLocationGuide(true);
          } else if (err.code === err.POSITION_UNAVAILABLE || err.code === err.TIMEOUT) {
            errorMsg = "Location unavailable. Please check your signal and retry.";
          }
          
          setError(errorMsg);
          setIsLoading(false);
          setIsFlashActive(false);
          setSosStep(0);
          addLog(`ERROR: ${errorMsg.toUpperCase()}`);
          navigator.geolocation.clearWatch(id);
          setWatchId(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
      setWatchId(id);
    } else {
      setError("Geolocation is not supported by your browser.");
      setIsLoading(false);
      setIsFlashActive(false);
      setSosStep(0);
      addLog("ERROR: Geolocation Unsupported.");
    }
  };

  const resetDemo = () => {
    if (watchId) navigator.geolocation.clearWatch(watchId);
    setWatchId(null);
    setPhoneNumber("");
    setIsLoading(false);
    setLocation(null);
    setError(null);
    setSuccessMessage(null);
    setIsFlashActive(false);
    setSosStep(0);
  };

  return (
    <section id="demo" className={`py-24 relative transition-colors duration-500 overflow-hidden ${isFlashActive ? "sos-active-flash" : "bg-luxury-blue"} ${isShaking ? "animate-shake" : ""}`}>
      {/* Background Ripple Waves */}
      {isFlashActive && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="animate-ripple-pulse w-[1000px] h-[1000px]" />
          <div className="animate-ripple-pulse w-[1500px] h-[1500px] [animation-delay:1s]" />
          <div className="animate-ripple-pulse w-[2000px] h-[2000px] [animation-delay:2s]" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16 gsap-reveal">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tighter"
          >
            Emergency <span className="text-red-500">SOS Tracking</span> Demo
          </motion.h2>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto">Experience the power of Ornamaa's instant response system with 3D simulation.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="bg-glass p-8 md:p-12 rounded-[3rem] shadow-2xl relative overflow-hidden h-full flex flex-col justify-between"
          >
            <div className="space-y-8">
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isFlashActive ? "bg-red-500" : "bg-white/5"}`}>
                  <Bell className={isFlashActive ? "text-white animate-bounce" : "text-gray-400"} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">SOS Protocol</h3>
                  <p className="text-gray-400 text-sm">Step-by-step emergency simulation</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-400 uppercase tracking-widest">Emergency Contact</label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-end gap-0.5 h-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`w-0.5 rounded-full ${i <= 3 ? "bg-neon-blue" : "bg-white/10"}`} style={{ height: `${i * 25}%` }} />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Battery size={12} className="text-green-500" />
                      <span className="text-[10px] font-mono text-gray-500">98%</span>
                    </div>
                  </div>
                </div>
                <div className="relative group">
                  <input 
                    type="tel" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter emergency contact number"
                    className={`w-full bg-white/5 border rounded-2xl px-8 py-5 focus:outline-none transition-all text-xl font-mono ${inputError ? "border-red-500 animate-shake" : isValid ? "border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]" : "border-white/10 focus:border-red-500"}`}
                  />
                  {isValid && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-green-500"
                    >
                      <Shield size={20} fill="currentColor" />
                    </motion.div>
                  )}
                </div>
              </div>

              <MagneticButton 
                onClick={handleActivateSOS}
                disabled={isLoading}
                className={`w-full bg-red-600 hover:bg-red-700 text-white font-black py-6 rounded-2xl transition-all flex items-center justify-center gap-4 shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_60px_rgba(220,38,38,0.6)] ${!isLoading && !location ? "animate-button-pulse" : ""}`}
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Shield className="group-hover:animate-pulse" />
                )}
                <span className="text-2xl uppercase tracking-tighter">Activate SOS</span>
              </MagneticButton>

              <AnimatePresence>
                {successMessage && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-6 bg-green-500/10 border border-green-500/30 rounded-2xl text-green-400 font-medium flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                      <p className="text-lg">{successMessage}</p>
                    </div>
                    <button 
                      onClick={resetDemo}
                      className="text-sm text-green-400/60 hover:text-green-400 underline text-left transition-colors"
                    >
                      Reset simulation
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 font-medium flex flex-col gap-4"
                >
                  <div className="flex items-center gap-4">
                    <AlertTriangle className="shrink-0 text-red-500" />
                    <p>{error}</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleActivateSOS}
                      className="text-xs bg-red-500/20 hover:bg-red-500/30 px-6 py-3 rounded-xl transition-all font-bold uppercase tracking-widest flex items-center gap-2"
                    >
                      <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                      Try Again
                    </button>
                    {error.includes("enable") && (
                      <button 
                        onClick={() => setShowLocationGuide(true)}
                        className="text-xs bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all font-bold uppercase tracking-widest flex items-center gap-2"
                      >
                        <Settings size={14} />
                        Enable Location
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            <div className="mt-12 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Alert", active: sosStep >= 1, icon: <Bell size={16} />, loading: sosStep === 1 },
                  { label: "GPS", active: sosStep >= 2, icon: <MapPin size={16} />, loading: sosStep === 2 },
                  { label: "Sent", active: sosStep >= 3, icon: <Send size={16} />, loading: false }
                ].map((step, i) => (
                  <div key={i} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-500 ${step.active ? (i === 2 ? "bg-green-500/20 border-green-500/50 text-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]" : "bg-red-500/20 border-red-500/50 text-red-400") : "bg-white/5 border-white/10 text-gray-600"}`}>
                    <div className="relative">
                      {step.loading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        step.icon
                      )}
                      {step.active && !step.loading && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 2, opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className={`absolute inset-0 rounded-full ${i === 2 ? "bg-green-500" : "bg-red-500"}`}
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{step.label}</span>
                  </div>
                ))}
              </div>

              {/* System Logs */}
              {logs.length > 0 && (
                <div className="bg-black/40 rounded-2xl p-4 border border-white/5 font-mono text-[10px] space-y-1 h-24 overflow-hidden">
                  <AnimatePresence initial={false}>
                    {logs.map((log, i) => (
                      <motion.div
                        key={log + i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`${i === 0 ? "text-neon-blue" : "text-gray-600"}`}
                      >
                        {`> ${log}`}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="space-y-8 h-full"
          >
            {/* 3D Ring Simulation */}
            <div className="bg-glass rounded-[3rem] p-8 border border-white/10 h-[300px] relative overflow-hidden">
              <div className="absolute top-6 left-8 z-10">
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Device Status</h4>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${isFlashActive ? "bg-red-500 animate-pulse" : "bg-green-500"}`} />
                  <span className="text-xs font-mono">{isFlashActive ? "SOS ACTIVE" : "STANDBY"}</span>
                </div>
              </div>
              
              {isFlashActive && (
                <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
                  <LottieAnimation 
                    url="https://assets9.lottiefiles.com/packages/lf20_TkwmiA.json" 
                    className="w-full h-full"
                  />
                </div>
              )}
              
              <Ring3D isSOSActive={isFlashActive} />
            </div>

            {/* Map Interface */}
            <div className="relative aspect-video md:aspect-square lg:aspect-auto lg:flex-grow rounded-[3rem] overflow-hidden bg-luxury-dark/50 border border-white/10 shadow-2xl min-h-[400px]">
              <AnimatePresence mode="wait">
                {sosStep === 1 || (sosStep === 2 && !location) ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-luxury-blue/80 backdrop-blur-md z-20"
                  >
                    <div className="relative">
                      <Loader2 className="w-16 h-16 text-red-500 animate-spin" />
                      <div className="absolute inset-0 w-16 h-16 border-4 border-red-500/20 rounded-full animate-ping" />
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold text-white uppercase tracking-tighter">
                        {sosStep === 1 ? "Initializing Alert" : "GPS Satellite Lock"}
                      </p>
                      <p className="text-sm text-gray-500 animate-pulse">
                        {sosStep === 1 ? "Establishing secure channel..." : "Connecting to satellite network..."}
                      </p>
                    </div>
                  </motion.div>
                ) : location ? (
                  <motion.div 
                    key="map"
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0"
                  >
                    {isMapLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-luxury-dark/50 z-10">
                        <Loader2 className="w-12 h-12 text-red-500 animate-spin" />
                      </div>
                    )}
                    <iframe 
                      width="100%" 
                      height="100%" 
                      frameBorder="0" 
                      scrolling="no" 
                      marginHeight={0} 
                      marginWidth={0} 
                      onLoad={() => setIsMapLoading(false)}
                      src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
                      className="grayscale contrast-125 brightness-75"
                    />
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="relative">
                        <motion.div 
                          initial={{ y: -100, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.5 }}
                          className="relative z-10"
                        >
                          <MapPin className="text-red-500" size={64} fill="currentColor" />
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/40 rounded-full blur-sm" />
                        </motion.div>
                        <div className="animate-ripple-pulse w-32 h-32" />
                        <div className="animate-ripple-pulse w-48 h-48 [animation-delay:1s]" />
                        
                        {/* Simulated Route Animation */}
                        <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 overflow-visible">
                          <motion.path
                            d="M 0 0 Q 50 -50 100 0 T 200 0"
                            fill="none"
                            stroke="rgba(239, 68, 68, 0.5)"
                            strokeWidth="4"
                            strokeDasharray="10 10"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 3, ease: "linear", repeat: Infinity }}
                          />
                          <motion.circle
                            r="6"
                            fill="#ef4444"
                            initial={{ offsetDistance: "0%" }}
                            animate={{ offsetDistance: "100%" }}
                            transition={{ duration: 3, ease: "linear", repeat: Infinity }}
                            style={{ offsetPath: "path('M 0 0 Q 50 -50 100 0 T 200 0')" }}
                          />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Map Overlay Info */}
                    <div className="absolute top-6 right-6 flex flex-col gap-3">
                      <div className="bg-luxury-blue/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-3">
                        <Activity size={14} className="text-red-500" />
                        <span className="text-[10px] font-mono uppercase tracking-widest">Live Tracking Active</span>
                      </div>
                    </div>

                    <div className="absolute bottom-6 left-6 right-6 bg-luxury-blue/90 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-2xl">
                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Latitude</span>
                          <p className="text-2xl font-mono text-neon-blue">{location.lat.toFixed(6)}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Longitude</span>
                          <p className="text-2xl font-mono text-neon-purple">{location.lng.toFixed(6)}</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Globe size={14} className="text-gray-500" />
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest">Satellite Lock: 100%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock size={14} className="text-green-500" />
                          <span className="text-[10px] text-green-500 uppercase tracking-widest">Encrypted</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="offline"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 bg-luxury-dark/40"
                  >
                    <div className="w-32 h-32 rounded-full bg-white/5 flex items-center justify-center mb-8 relative">
                      <MapPin className="text-gray-700" size={64} />
                      <div className="absolute inset-0 border-2 border-white/5 rounded-full animate-ping" />
                    </div>
                    <h4 className="text-2xl font-bold mb-2">Map Interface Offline</h4>
                    <p className="text-gray-500 max-w-xs">Activate the SOS protocol to initialize real-time satellite tracking simulation.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
        
        <p className="text-center mt-12 text-gray-500 text-sm italic font-medium">
          "This is a high-fidelity demo simulation of the Ornamaa emergency response ecosystem."
        </p>

        {/* Location Permission Guide Modal */}
        <AnimatePresence>
          {showLocationGuide && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLocationGuide(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-lg bg-luxury-dark border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-neon-blue to-neon-purple" />
                
                <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500">
                    <MapPin size={32} />
                  </div>
                  <button 
                    onClick={() => setShowLocationGuide(false)}
                    className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <h3 className="text-3xl font-black mb-4 tracking-tighter">Enable Location Access</h3>
                <p className="text-gray-400 mb-8 leading-relaxed">To provide real-time emergency tracking, Ornamaa requires access to your device's GPS. Please follow the steps below to enable it.</p>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-neon-blue font-bold uppercase tracking-widest text-xs">
                      <Monitor size={16} />
                      <span>Desktop (Chrome/Edge)</span>
                    </div>
                    <ul className="space-y-3 text-sm text-gray-300">
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                        <span>Click the <span className="text-white font-bold">🔒 Lock Icon</span> in the URL bar.</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                        <span>Find <span className="text-white font-bold">Location</span> in the dropdown.</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                        <span>Switch the toggle to <span className="text-neon-blue font-bold">Allow</span>.</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">4</span>
                        <span>Refresh the page to apply changes.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-neon-purple font-bold uppercase tracking-widest text-xs">
                      <Smartphone size={16} />
                      <span>Mobile (iOS/Android)</span>
                    </div>
                    <ul className="space-y-3 text-sm text-gray-300">
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                        <span>Tap browser settings (three dots or AA).</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                        <span>Go to <span className="text-white font-bold">Site Settings</span> → <span className="text-white font-bold">Location</span>.</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                        <span>Enable location access for this site.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-12 flex gap-4">
                  <button 
                    onClick={() => {
                      setShowLocationGuide(false);
                      handleActivateSOS();
                    }}
                    className="flex-1 bg-white text-black py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-neon-blue transition-colors"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => window.location.reload()}
                    className="flex-1 bg-white/5 border border-white/10 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-white/10 transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

const TargetCursor = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div 
      className="target-cursor-wrapper"
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px` 
      }}
    >
      <div className="target-cursor-dot" />
      <div className="target-cursor-corner corner-tl" />
      <div className="target-cursor-corner corner-tr" />
      <div className="target-cursor-corner corner-br" />
      <div className="target-cursor-corner corner-bl" />
    </div>
  );
};

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled ? "bg-luxury-blue/90 backdrop-blur-md py-4 shadow-xl" : "bg-transparent py-8"}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-black tracking-tighter flex items-center gap-3 cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <span className="text-white">ORNAMAA</span>
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" />
        </motion.div>

        <div className="hidden md:flex items-center gap-12">
          {["Features", "Demo", "Technology"].map((item) => (
            <button 
              key={item} 
              onClick={() => scrollToSection(item.toLowerCase())}
              className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors relative group"
            >
              {item}
              <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-neon-blue transition-all group-hover:w-full" />
            </button>
          ))}
          
          <MagneticButton 
            onClick={() => scrollToSection("demo")}
            className="bg-white text-black px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest hover:bg-neon-blue transition-colors"
          >
            Buy Now
          </MagneticButton>
        </div>

        <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            className="md:hidden fixed inset-0 bg-luxury-blue z-50 p-12 flex flex-col gap-8"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="text-2xl font-black">ORNAMAA</span>
              <button onClick={() => setIsMobileMenuOpen(false)}><X size={32} /></button>
            </div>
            {["Features", "Demo", "Technology"].map((item) => (
              <button key={item} onClick={() => scrollToSection(item.toLowerCase())} className="text-4xl font-black uppercase tracking-tighter hover:text-neon-blue transition-colors text-left">{item}</button>
            ))}
            <div className="mt-auto">
              <button onClick={() => scrollToSection("demo")} className="w-full bg-white text-black py-6 rounded-2xl text-xl font-black uppercase">Buy Now</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-luxury-blue">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-neon-purple/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-neon-blue/10 rounded-full blur-[150px] animate-pulse delay-1000" />
        <div className="absolute inset-0 opacity-20">
          <Antigravity 
            count={150} 
            color="#00f2ff" 
            particleSize={1} 
            magnetRadius={20} 
            ringRadius={15} 
            autoAnimate={true}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="gsap-reveal">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
              <Zap size={14} className="text-neon-blue" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Next-Gen Safety Wearable</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black leading-[0.9] mb-8 tracking-tighter">
              <span className="text-gradient block">ELEGANCE</span>
              MEETS PROTECTION
            </h1>
            <p className="text-xl text-gray-400 mb-12 max-w-lg leading-relaxed font-medium">
              A masterpiece of jewelry that doubles as your personal guardian. Ornamaa merges high-fashion with high-tech security, ensuring you're never alone.
            </p>
            <div className="flex flex-wrap gap-6">
              <MagneticButton onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })} className="bg-gradient-to-r from-neon-blue to-neon-purple text-white px-10 py-5 rounded-full font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-neon-blue/20">
                Live Demo
              </MagneticButton>
              <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="group flex items-center gap-3 text-white font-bold uppercase tracking-widest text-xs hover:text-neon-blue transition-colors">
                Learn More
                <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-black group-hover:border-white transition-all">
                  <ChevronRight size={16} />
                </div>
              </button>
            </div>
          </motion.div>
        </div>

        <div className="relative h-[600px] lg:h-[800px] gsap-reveal">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[400px] h-[400px] bg-neon-blue/5 rounded-full blur-[100px] animate-pulse" />
          </div>
          <Ring3D />
          
          {/* Floating Stats */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 right-0 bg-glass p-6 rounded-3xl border border-white/10 shadow-2xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                <Activity size={20} />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">System Status</p>
                <p className="text-lg font-black">ACTIVE</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-1/4 left-0 bg-glass p-6 rounded-3xl border border-white/10 shadow-2xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-neon-blue/20 flex items-center justify-center text-neon-blue">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">GPS Signal</p>
                <p className="text-lg font-black">EXCELLENT</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const BrandStory = () => {
  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden bg-luxury-blue">
      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-serif italic mb-8"
        >
          "Safety is not a choice. It is a right."
        </motion.h2>
        <motion.div 
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          className="h-1 w-24 bg-gold mx-auto mb-8"
        />
        <p className="text-xl text-gray-300 leading-relaxed">
          In a world that never sleeps, your peace of mind shouldn't either. Ornamaa was born from the vision of merging high-fashion with high-tech security, creating a silent guardian that fits perfectly on your finger.
        </p>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    { icon: <Bell className="text-red-400" />, title: "Hidden SOS Button", desc: "A discreet pressure-sensitive trigger hidden beneath the gemstone." },
    { icon: <MapPin className="text-blue-400" />, title: "GPS + GSM Integration", desc: "Real-time tracking that works even in low-signal areas." },
    { icon: <Shield className="text-neon-blue" />, title: "Instant SOS System", desc: "Alerts your emergency contacts and local authorities in seconds." },
    { icon: <User className="text-purple-400" />, title: "Discreet Jewelry Design", desc: "Crafted in 18K gold plating, indistinguishable from luxury jewelry." },
    { icon: <Battery className="text-green-400" />, title: "Rechargeable Battery", desc: "Up to 7 days of standby time with ultra-fast charging." },
    { icon: <Smartphone className="text-neon-purple" />, title: "Mobile App Sync", desc: "Control everything from your phone with our dedicated app." },
  ];

  return (
    <section id="features" className="py-32 bg-luxury-blue relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-24 gsap-reveal">
          <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter">WHAT IS <span className="text-gradient">ORNAMAA?</span></h2>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto font-medium">A masterpiece of jewelry that doubles as your personal guardian, merging high-fashion with high-tech security.</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05, y: -10 }}
              className="bg-glass p-10 rounded-[2.5rem] border border-white/5 group hover:border-neon-blue/30 transition-all duration-500 flex flex-col h-full"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:bg-neon-blue/10 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-2xl font-black mb-4 group-hover:text-neon-blue transition-colors uppercase tracking-tighter">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed font-medium">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Timeline = () => {
  const steps = [
    { title: "Press Hidden Button", desc: "A discreet long-press activates the silent SOS protocol.", icon: <Bell size={32} /> },
    { title: "GPS Module Activates", desc: "The ring instantly locks onto your precise location.", icon: <MapPin size={32} /> },
    { title: "Live Location Sent", desc: "Your contacts receive a link to track you in real-time.", icon: <Send size={32} /> },
  ];

  return (
    <section className="py-24 bg-luxury-dark/20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-5xl md:text-7xl font-black mb-24 text-center tracking-tighter gsap-reveal">HOW IT <span className="text-gradient">WORKS</span></h2>
        
        <div className="relative">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-white/5 -translate-y-1/2 hidden md:block" />
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-neon-blue via-neon-purple to-neon-blue -translate-y-1/2 hidden md:block origin-left" 
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            {steps.map((s, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="text-center group"
              >
                <div className="w-56 h-56 mx-auto rounded-full bg-glass border-4 border-white/5 shadow-2xl mb-8 flex items-center justify-center text-neon-blue group-hover:border-neon-blue/30 transition-all duration-500 relative">
                  <div className="absolute inset-0 rounded-full bg-neon-blue/5 scale-0 group-hover:scale-100 transition-transform duration-500" />
                  {s.icon}
                </div>
                <div className="inline-block bg-white text-black w-12 h-12 rounded-full font-black flex items-center justify-center mb-6 shadow-xl group-hover:bg-neon-blue transition-colors">
                  {i + 1}
                </div>
                <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">{s.title}</h3>
                <p className="text-gray-400 leading-relaxed font-medium">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const TechnicalBlueprint = () => {
  const components = [
    { name: "Micro-Camera", desc: "Ultra-compact lens for discreet surroundings capture during SOS activation.", icon: <Smartphone size={20} /> },
    { name: "Microcontroller", desc: "The brain of Ornamaa, processing encrypted signals and managing power efficiency.", icon: <Shield size={20} /> },
    { name: "Lipo Battery", desc: "High-density lithium polymer battery providing up to 7 days of standby power.", icon: <Battery size={20} /> },
    { name: "Push Button", desc: "Discreet, pressure-sensitive trigger hidden beneath the central gemstone.", icon: <Bell size={20} /> },
  ];

  return (
    <section className="py-32 bg-luxury-blue relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-24 items-center">
          <div className="gsap-reveal">
            <div className="relative aspect-square max-w-lg mx-auto">
              <div className="absolute inset-0 bg-neon-blue/5 rounded-full blur-[100px] animate-pulse" />
              
              <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
                <LottieAnimation 
                  url="https://assets10.lottiefiles.com/packages/lf20_698vut.json" 
                  className="w-full h-full"
                />
              </div>
              
              <Ring3D />
              
              {/* Technical Callouts */}
              <motion.div 
                animate={{ x: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute top-0 -right-8 bg-glass p-4 rounded-2xl border border-white/10 backdrop-blur-md"
              >
                <p className="text-[10px] font-black text-neon-blue uppercase tracking-widest">Micro-Camera 4K</p>
              </motion.div>
              
              <motion.div 
                animate={{ x: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-1/4 -left-8 bg-glass p-4 rounded-2xl border border-white/10 backdrop-blur-md"
              >
                <p className="text-[10px] font-black text-neon-purple uppercase tracking-widest">Lipo Battery 7D</p>
              </motion.div>
            </div>
          </div>

          <div className="gsap-reveal">
            <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter uppercase">Smart <span className="text-gradient">Engineering</span></h2>
            <p className="text-gray-400 text-xl mb-12 leading-relaxed font-medium">
              Inside every Ornamaa ring lies a marvel of miniaturization. We've packed enterprise-grade security hardware into a form factor that feels like a piece of high-end jewelry.
            </p>
            <div className="grid gap-6">
              {components.map((c, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-6 p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-neon-blue/30 transition-all duration-500 group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-neon-blue group-hover:bg-neon-blue/10 transition-colors shrink-0">
                    {c.icon}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">{c.name}</h4>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">{c.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const WhyOrnamaa = () => {
  return (
    <section className="py-24 bg-luxury-dark">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-8">Why Choose <span className="text-gold">Ornamaa?</span></h2>
          <p className="text-gray-400">Designed for safety, crafted for elegance.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {[
            { title: "Silent Activation", desc: "No sound, no light. Just a discreet press to alert your loved ones." },
            { title: "Global Connectivity", desc: "Works in over 120 countries with built-in GSM roaming." },
            { title: "Fashion First", desc: "Designed by award-winning jewelers to complement any outfit." },
            { title: "Privacy Guaranteed", desc: "End-to-end encrypted data transmission. Your location is only shared when you activate SOS." }
          ].map((item, i) => (
            <div key={i} className="bg-glass p-8 rounded-2xl border border-white/5">
              <h3 className="text-xl font-bold text-gold mb-3">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const SizingGuide = () => {
  return (
    <section className="py-24 bg-luxury-blue/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-glass p-12 rounded-[3rem] border border-white/10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Find Your <span className="text-gold">Perfect Fit</span></h2>
              <p className="text-gray-400 mb-8">
                A smart ring needs to be comfortable for all-day wear. Our sizing kit ensures you get the exact fit for your finger, maximizing both comfort and sensor accuracy.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">1</div>
                  <p className="text-gray-300">Order your Ornamaa ring today.</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">2</div>
                  <p className="text-gray-300">Receive a free sizing kit within 2 days.</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">3</div>
                  <p className="text-gray-300">Confirm your size via our mobile app.</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10">
                <span className="text-3xl font-bold text-gold">US 6-12</span>
                <span className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Available Sizes</span>
              </div>
              <div className="aspect-square bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10">
                <span className="text-3xl font-bold text-gold">4.5g</span>
                <span className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Ultra Lightweight</span>
              </div>
              <div className="aspect-square bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10">
                <span className="text-3xl font-bold text-gold">2.5mm</span>
                <span className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Slim Profile</span>
              </div>
              <div className="aspect-square bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10">
                <span className="text-3xl font-bold text-gold">360°</span>
                <span className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Comfort Band</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ProductShowcase = () => {
  return (
    <section className="py-24 relative bg-luxury-blue">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-5xl font-serif italic mb-16">Ornamaa Gold Edition</h2>
        
        <div className="relative group max-w-2xl mx-auto">
          <motion.div 
            animate={{ 
              rotateY: [0, 10, -10, 0],
              y: [0, -10, 0]
            }}
            transition={{ duration: 6, repeat: Infinity }}
            className="relative z-10 aspect-square bg-glass rounded-full border-8 border-gold flex items-center justify-center shadow-[0_0_100px_rgba(212,175,55,0.2)]"
          >
            <div className="text-gold">
              <Shield size={120} />
            </div>
          </motion.div>
          
          {/* Floating Labels */}
          <div className="absolute top-1/4 left-0 md:-left-12 bg-glass p-4 rounded-xl border-gold/30">
            <p className="text-gold font-bold">18K Gold Plated</p>
          </div>
          <div className="absolute bottom-1/4 right-0 md:-right-12 bg-glass p-4 rounded-xl border-gold/30">
            <p className="text-gold font-bold">Hypoallergenic</p>
          </div>
        </div>

        <div className="mt-16 space-y-6">
          <p className="text-6xl font-bold text-gold">₹1400</p>
          <p className="text-gray-400">Limited Edition Launch Price</p>
          <button className="bg-gradient-to-r from-gold via-yellow-500 to-gold px-12 py-5 rounded-full text-luxury-blue font-bold text-xl hover:scale-105 transition-transform shadow-[0_0_40px_rgba(212,175,55,0.4)]">
            Buy Now
          </button>
        </div>
      </div>
    </section>
  );
};

const OrderPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    pincode: "",
    date: ""
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <section className="py-24 min-h-[60vh] flex items-center justify-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-glass p-12 rounded-[2rem] text-center max-w-md"
        >
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
            <Shield className="text-white" size={40} />
          </div>
          <h2 className="text-3xl font-bold mb-4">Order Placed!</h2>
          <p className="text-gray-400 mb-8">Thank you for choosing Ornamaa. Your safety is our priority. We'll contact you shortly for confirmation.</p>
          <button 
            onClick={() => setIsSubmitted(false)}
            className="text-gold font-bold hover:underline"
          >
            Back to Home
          </button>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-luxury-dark/40">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16">
        <div>
          <h2 className="text-4xl font-bold mb-8">Own Your Safety Today</h2>
          <ul className="space-y-6">
            {[
              "Free Express Delivery",
              "1 Year Warranty",
              "24/7 Monitoring Support",
              "Premium Velvet Packaging",
              "Mobile App Subscription Included"
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-4 text-gray-300">
                <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
                  <ChevronRight size={14} className="text-gold" />
                </div>
                {item}
              </li>
            ))}
          </ul>
          
          <div className="mt-12 p-8 bg-glass rounded-2xl border-gold/20">
             <div className="flex justify-between items-center mb-4">
               <span className="text-gray-400">Subtotal</span>
               <span className="font-bold">₹1400</span>
             </div>
             <div className="flex justify-between items-center mb-4">
               <span className="text-gray-400">Shipping</span>
               <span className="text-green-400 font-bold">FREE</span>
             </div>
             <div className="h-px bg-white/10 my-4" />
             <div className="flex justify-between items-center">
               <span className="text-xl font-bold">Total</span>
               <span className="text-2xl font-bold text-gold">₹1400</span>
             </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-glass p-8 rounded-3xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
              <input 
                required
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-gold outline-none"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Phone Number</label>
              <input 
                required
                type="tel" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-gold outline-none"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Delivery Address</label>
            <textarea 
              required
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-gold outline-none"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Pincode</label>
              <input 
                required
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-gold outline-none"
                value={formData.pincode}
                onChange={(e) => setFormData({...formData, pincode: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Preferred Delivery Date</label>
              <input 
                required
                type="date" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-gold outline-none"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-gold text-luxury-blue font-bold py-4 rounded-xl hover:bg-gold-light transition-colors shadow-lg"
          >
            Complete Purchase
          </button>
        </form>
      </div>
    </section>
  );
};

const AboutPage = () => {
  const team = [
    { name: "Raudra Shiv Kumar", role: "Leader", initial: "R" },
    { name: "Tanish Jain", role: "Website Design", initial: "T" },
    { name: "Dev", role: "Member", initial: "D" },
    { name: "Askhar", role: "Member", initial: "A" },
    { name: "Ankur", role: "Member", initial: "A" },
    { name: "Maharishi", role: "Member", initial: "M" },
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden">
      {/* Floating Geometric Shapes */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ rotate: 360, x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-10 left-10 w-20 h-20 border border-gold/20 rounded-lg"
        />
        <motion.div 
          animate={{ rotate: -360, x: [0, -40, 0], y: [0, -20, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute bottom-20 right-10 w-32 h-32 border border-purple-500/20 rounded-full"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <h2 className="text-4xl font-bold mb-16 text-center">Meet the Visionaries</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {team.map((m, i) => (
            <motion.div 
              key={i}
              whileHover={{ rotateY: 10, y: -10 }}
              className="bg-glass p-8 rounded-3xl text-center border border-white/5 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-24 h-24 bg-gradient-to-br from-gold to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold text-luxury-blue shadow-lg group-hover:shadow-gold/30 transition-all relative z-10">
                {m.initial}
              </div>
              <h3 className="text-xl font-bold mb-2 relative z-10">{m.name}</h3>
              <p className="text-gold text-sm font-medium uppercase tracking-widest relative z-10">{m.role}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ContactPage = () => {
  return (
    <section id="contact" className="py-24 bg-luxury-dark/60">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16">
        <div>
          <h2 className="text-4xl font-bold mb-8">Get in Touch</h2>
          <p className="text-gray-400 mb-12">Have questions about Ornamaa? Our team is here to help you 24/7.</p>
          
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-gold">
                <Phone size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Call Us</p>
                <p className="font-bold">+91 12345 67890</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-gold">
                <Mail size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Email Us</p>
                <p className="font-bold">hello@ornamaa.com</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-gold">
                <MapPin size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-400">Visit Us</p>
                <p className="font-bold">Luxury Tech Hub, Bangalore, India</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-12">
            {[Instagram, Twitter, Facebook].map((Icon, i) => (
              <a key={i} href="#" className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center hover:bg-gold hover:text-luxury-blue transition-all">
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>

        <div className="bg-glass p-8 rounded-3xl">
          <form className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <input type="text" placeholder="Your Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold" />
              <input type="email" placeholder="Your Email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold" />
            </div>
            <input type="text" placeholder="Subject" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold" />
            <textarea rows={4} placeholder="Your Message" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-gold" />
            <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 py-4 rounded-xl font-bold hover:shadow-lg transition-all">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 border-t border-white/10 bg-luxury-blue">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-center md:text-left">
          <div className="text-2xl font-bold text-gold mb-2">ORNAMAA</div>
          <p className="text-sm text-gray-500">© 2026 Ornamaa Smart Safety. All rights reserved.</p>
        </div>
        
        <div className="flex gap-8 text-sm text-gray-400">
          <a href="#" className="hover:text-gold transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-gold transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-gold transition-colors">Shipping Policy</a>
        </div>
        
        <div className="text-sm text-gray-500">
          Designed with ❤️ by Tanish Jain
        </div>
      </div>
    </footer>
  );
};

// --- Main App ---

export default function App() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reveals = document.querySelectorAll(".gsap-reveal");
    
    reveals.forEach((el) => {
      gsap.fromTo(el, 
        { opacity: 0, y: 50, visibility: "hidden" },
        { 
          opacity: 1, 
          y: 0, 
          visibility: "visible",
          duration: 1, 
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="font-sans selection:bg-neon-blue selection:text-black">
      <Navbar />
      <main ref={mainRef}>
        <Hero />
        <BrandStory />
        <Features />
        <EmergencySOSTrackingDemo />
        <Timeline />
        <TechnicalBlueprint />
        <WhyOrnamaa />
        <SizingGuide />
        <ProductShowcase />
        <OrderPage />
        <AboutPage />
        <ContactPage />
      </main>
      <Footer />
    </div>
  );
}
