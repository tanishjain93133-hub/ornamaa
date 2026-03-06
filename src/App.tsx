import { motion, useScroll, useTransform } from "motion/react";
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
  Loader2
} from "lucide-react";
import { useState, useEffect, useRef, FormEvent } from "react";
import { Sun, Moon } from "lucide-react";
import Antigravity from "./components/Antigravity";

// --- Components ---

const EmergencySOSTrackingDemo = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleActivateSOS = () => {
    if (phoneNumber.length < 10 || !/^\d+$/.test(phoneNumber)) {
      alert("Please enter a valid emergency contact number (at least 10 digits).");
      return;
    }

    setIsFlashActive(true);
    setIsLoading(true);
    setIsMapLoading(true);
    setError(null);
    setSuccessMessage(null);
    setLocation(null);

    // Step 1: Flash effect
    setTimeout(() => setIsFlashActive(false), 1500);

    // Step 2: Geolocation
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });
          setIsLoading(false);
          setSuccessMessage(`Emergency alert sent successfully to ${phoneNumber}.`);
        },
        (err) => {
          console.error(err);
          setError("Failed to fetch location. Please enable location permissions.");
          setIsLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setIsLoading(false);
    }
  };

  const resetDemo = () => {
    setPhoneNumber("");
    setIsLoading(false);
    setLocation(null);
    setError(null);
    setSuccessMessage(null);
    setIsFlashActive(false);
  };

  return (
    <section id="demo" className={`py-24 relative transition-colors duration-500 ${isFlashActive ? "sos-active-flash" : "bg-luxury-blue/20"}`}>
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            Emergency <span className="text-red-500">SOS Tracking</span> Demo
          </motion.h2>
          <p className="text-gray-400">Experience the power of Ornamaa's instant response system.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="bg-glass p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
        >
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">Emergency Contact</label>
                <input 
                  type="tel" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter emergency contact number"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-red-500 transition-all text-lg"
                />
              </div>

              <button 
                onClick={handleActivateSOS}
                disabled={isLoading}
                className={`group relative w-full bg-red-600 hover:bg-red-700 text-white font-bold py-5 rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_40px_rgba(220,38,38,0.5)] ${!isLoading && !location ? "animate-button-pulse" : ""}`}
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Shield className="group-hover:animate-pulse" />
                )}
                <span className="text-xl">Activate SOS</span>
              </button>

              {successMessage && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-6 bg-green-500/20 border border-green-500/50 rounded-2xl text-green-400 font-medium flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    {successMessage}
                  </div>
                  <button 
                    onClick={resetDemo}
                    className="text-xs text-green-400/60 hover:text-green-400 underline text-left transition-colors"
                  >
                    Try demo again
                  </button>
                </motion.div>
              )}

              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 font-medium">
                  {error}
                </div>
              )}
            </div>

            <div className="relative aspect-square rounded-3xl overflow-hidden bg-luxury-dark/50 border border-white/10">
              {isLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-12 h-12 text-red-500 animate-spin" />
                  <p className="text-sm text-gray-400 animate-pulse">Fetching GPS Coordinates...</p>
                </div>
              ) : location ? (
                <div className="absolute inset-0">
                  {isMapLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-luxury-dark/50 z-10">
                      <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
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
                  />
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="relative">
                      <div className="radar-pulse w-24 h-24 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2" />
                      <div className="radar-pulse w-24 h-24 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 [animation-delay:1s]" />
                      <MapPin className="text-red-500 animate-bounce relative z-10" size={48} fill="currentColor" />
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 bg-luxury-blue/90 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div>
                        <span className="text-gray-500">LAT:</span> <span className="text-gold">{location.lat.toFixed(6)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">LNG:</span> <span className="text-gold">{location.lng.toFixed(6)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <MapPin className="text-gray-600" size={40} />
                  </div>
                  <p className="text-gray-500 text-sm">Activate SOS to view live tracking map</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
        
        <p className="text-center mt-8 text-gray-500 text-xs italic">
          "This is a demo simulation of the Ornamaa emergency system."
        </p>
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
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('light-mode');
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled ? "bg-luxury-blue/90 backdrop-blur-md py-4 shadow-xl" : "bg-transparent py-6"}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-bold tracking-tighter flex items-center gap-2"
        >
          <span className="text-gold">ORNAMAA</span>
          <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
        </motion.div>

        <div className="hidden md:flex items-center gap-8">
          {["Home", "Features", "Demo", "Product", "About", "Contact"].map((item) => (
            <a 
              key={item} 
              href={`#${item.toLowerCase()}`} 
              className="text-sm font-medium hover:text-gold transition-colors relative group"
              aria-label={`Navigate to ${item}`}
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all group-hover:w-full" />
            </a>
          ))}
          
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-gold"
            aria-label="Toggle light/dark mode"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button className="bg-gradient-to-r from-gold to-yellow-600 px-6 py-2 rounded-full text-sm font-bold text-luxury-blue hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all" aria-label="Buy Ornamaa Ring Now">
            Buy Now
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-full left-0 w-full bg-luxury-blue border-t border-white/10 p-6 flex flex-col gap-4"
        >
          {["Home", "Features", "Demo", "Product", "About", "Contact"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-medium">{item}</a>
          ))}
        </motion.div>
      )}
    </nav>
  );
};

const Hero = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />
        <div className="absolute inset-0 opacity-40">
          <Antigravity 
            count={200} 
            color="#D4AF37" 
            particleSize={1.5} 
            magnetRadius={15} 
            ringRadius={12} 
            autoAnimate={true}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="font-hindi text-5xl md:text-7xl font-bold leading-tight mb-6">
            <span className="text-gradient block mb-2">✨ आपकी सुरक्षा,</span>
            अब आपकी उंगली में ✨
          </h1>
          <p className="text-xl md:text-2xl font-serif italic text-gold-light mb-4">
            Ornamaa – Smart Safety Ring for Women
          </p>
          <p className="text-gray-300 text-lg mb-8 max-w-lg leading-relaxed">
            Empowering confidence through elegance. A masterpiece of jewelry that doubles as your personal guardian, ensuring you're never alone.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#demo" className="bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform shadow-lg shadow-purple-500/20">
              Try Live Demo
            </a>
            <a href="#product" className="border border-gold/50 px-8 py-4 rounded-full font-bold hover:bg-gold/10 transition-colors">
              Explore Product
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative flex justify-center"
        >
          <div className="relative w-full max-w-md aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-transparent rounded-full blur-3xl" />
            <motion.div 
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full relative z-10 flex items-center justify-center"
            >
               <div className="w-64 h-64 rounded-full border-[12px] border-gold shadow-[0_0_50px_rgba(212,175,55,0.5)] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-luxury-blue via-transparent to-luxury-blue opacity-50" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.8)] animate-pulse" />
               </div>
            </motion.div>
          </div>
        </motion.div>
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
    { icon: <Shield className="text-gold" />, title: "Instant SOS System", desc: "Alerts your emergency contacts and local authorities in seconds." },
    { icon: <User className="text-purple-400" />, title: "Discreet Jewelry Design", desc: "Crafted in 18K gold plating, indistinguishable from luxury jewelry." },
    { icon: <Battery className="text-green-400" />, title: "Rechargeable Battery", desc: "Up to 7 days of standby time with ultra-fast charging." },
  ];

  return (
    <section id="features" className="py-24 bg-luxury-dark/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">What is <span className="text-gold">Ornamaa?</span></h2>
          <p className="text-gray-400 max-w-2xl mx-auto">A masterpiece of jewelry that doubles as your personal guardian.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-glass p-8 rounded-2xl border border-white/5 group hover:bg-gold/10 transition-colors"
            >
              <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:bg-gold/20 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-gold transition-colors">{f.title}</h3>
              <p className="text-gray-400">{f.desc}</p>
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
    <section className="py-24 bg-luxury-dark/20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold mb-16 text-center">How It Works</h2>
        
        <div className="relative">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-white/5 -translate-y-1/2 hidden md:block" />
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-gold via-purple-500 to-blue-500 -translate-y-1/2 hidden md:block origin-left" 
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            {steps.map((s, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="text-center"
              >
                <div className="w-48 h-48 mx-auto rounded-full bg-glass border-4 border-luxury-blue shadow-xl mb-6 flex items-center justify-center text-gold group hover:bg-gold/10 transition-colors">
                  {s.icon}
                </div>
                <div className="inline-block bg-gold text-luxury-blue w-10 h-10 rounded-full font-bold flex items-center justify-center mb-4 shadow-lg">
                  {i + 1}
                </div>
                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                <p className="text-gray-400">{s.desc}</p>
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
    <section className="py-24 bg-luxury-dark">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="relative"
          >
            <div className="relative aspect-square max-w-md mx-auto">
              {/* Technical Diagram Simulation based on user image */}
              <div className="absolute inset-0 border-2 border-gold/20 rounded-full animate-pulse" />
              <div className="absolute inset-4 border border-gold/10 rounded-full" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4/5 h-4/5 rounded-full border-4 border-gold/30 flex items-center justify-center relative">
                  {/* Internal Labels based on user image */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-luxury-blue border border-gold px-4 py-1 rounded-full text-[10px] font-mono text-gold z-20">CAMERA</div>
                  <div className="absolute top-1/4 left-1/2 -translate-x-1/2 bg-luxury-blue border border-gold/50 px-3 py-1 rounded-md text-[8px] font-mono z-20">MICROCONTROLLER</div>
                  <div className="absolute left-[-20px] top-1/2 -translate-y-1/2 rotate-[-90deg] bg-luxury-blue border border-gold/50 px-4 py-1 rounded-full text-[10px] font-mono z-20">LIPO BATTERY</div>
                  <div className="absolute bottom-8 right-[-10px] bg-luxury-blue border border-gold/50 px-3 py-1 rounded-md text-[8px] font-mono z-20">PUSH BUTTON</div>
                  
                  <div className="w-1/2 h-1/2 rounded-full border-2 border-gold/10" />
                </div>
              </div>
              {/* Decorative lines connecting components */}
              <div className="absolute top-0 left-1/2 w-px h-1/4 bg-gold/50" />
              <div className="absolute left-0 top-1/2 w-1/4 h-px bg-gold/50" />
              <div className="absolute bottom-1/4 right-0 w-1/4 h-px bg-gold/50 rotate-[-45deg]" />
            </div>
          </motion.div>

          <div>
            <h2 className="text-4xl font-bold mb-8">Smart <span className="text-gold">Engineering</span></h2>
            <p className="text-gray-400 mb-12">
              Inside every Ornamaa ring lies a marvel of miniaturization. We've packed enterprise-grade security hardware into a form factor that feels like a piece of high-end jewelry.
            </p>
            <div className="space-y-6">
              {components.map((c, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-6 p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10"
                >
                  <div className="w-12 h-12 rounded-lg bg-gold/10 flex items-center justify-center text-gold shrink-0">
                    {c.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">{c.name}</h4>
                    <p className="text-sm text-gray-500">{c.desc}</p>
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
  return (
    <div className="font-sans selection:bg-gold selection:text-luxury-blue">
      <TargetCursor />
      <Navbar />
      <main>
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
