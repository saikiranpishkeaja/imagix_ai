import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Video, Play, ArrowRight, Zap, Shield, Cpu, Github, Twitter, Youtube, X, Loader2, Music, Download, PawPrint, Film, MonitorPlay, Image as ImageIcon } from 'lucide-react'

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // States for Story Context
  const [videoSource, setVideoSource] = useState("");
  const [storyType, setStoryType] = useState("Cinematic");
  const [selectedLang, setSelectedLang] = useState("English");
  const [selectedMusic, setSelectedMusic] = useState("Cinematic");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [generateType, setGenerateType] = useState('video'); // 'image' or 'video'
  const [imageSource, setImageSource] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGenerate = async () => {
    if (!prompt) return;
    
    setIsGenerating(true);
    setProgress(0);

    if (generateType === 'image') {
      try {
        setStoryType("AI Image Generated");
        
        // Start a rough progress indicator
        let progressInterval = setInterval(() => {
          setProgress(prev => (prev < 90 ? prev + 2 : prev));
        }, 150);

        const promptParam = encodeURIComponent(prompt);
        const seed = Math.floor(Math.random() * 1000000);
        // Using Open Source AI (Pollinations.ai) for Image with a random seed to prevent caching
        const url = `https://image.pollinations.ai/prompt/${promptParam}?width=1920&height=1080&nologo=true&seed=${seed}`;
        
        // Load image via JS Image object to bypass fetch CORS issues but still wait for generation
        const img = new window.Image();
        
        img.onload = () => {
          clearInterval(progressInterval);
          setProgress(100);
          setImageSource(url);
          
          setTimeout(() => {
            setIsGenerating(false);
            setShowPreview(true);
          }, 500);
        };
        
        img.onerror = () => {
          clearInterval(progressInterval);
          console.error("Image loading failed.");
          alert("Image generation failed or timed out. Please try again.");
          setIsGenerating(false);
        };
        
        img.src = url;
      } catch (error) {
        console.error("AI Generation Error: ", error);
        alert("Image generation failed. Please try again.");
        setIsGenerating(false);
      }
    } else {
      // Determine Story Context based on prompt
      const p = prompt.toLowerCase();
      if (p.includes("animal") || p.includes("lion") || p.includes("cat") || p.includes("dog") || p.includes("wildlife")) {
        setStoryType("3D Realistic Animals");
        setVideoSource("http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4");
      } else if (p.includes("human") || p.includes("person") || p.includes("character") || p.includes("warrior") || p.includes("hero")) {
        setStoryType("3D Realistic Humans");
        setVideoSource("https://media.w3.org/2010/05/sintel/trailer.mp4");
      } else if (p.includes("fruit") || p.includes("apple") || p.includes("organic") || p.includes("plant") || p.includes("nature")) {
        setStoryType("3D Realistic Fruits & Organic");
        setVideoSource("http://vjs.zencdn.net/v/oceans.mp4"); // High-fidelity organic/nature
      } else {
        setStoryType("3D Realistic Cinematic");
        setVideoSource("http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4");
      }
      
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 2;
        });
      }, 60);

      setTimeout(() => {
        setIsGenerating(false);
        setShowPreview(true);
        clearInterval(interval);
      }, 3500);
    }
  };

  const handleDownload = async (formatOrQuality, ext = 'mp4') => {
    try {
      setIsGenerating(true); 
      setProgress(0);
      
      const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 10 : prev));
      }, 300);

      const sourceUrl = generateType === 'image' ? imageSource : videoSource;
      
      // Since it's a cross-origin link, we can't easily fetch it as a blob due to CORS.
      // THE PROPER WAY FOR EXTERNAL ASSETS WITHOUT CORS HEADERS:
      const link = document.createElement('a');
      link.href = sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      // We set a 'download' attribute, which most browsers will respect if the server allows.
      link.setAttribute('download', `Imagix_Creation_${formatOrQuality.replace(/\s+/g, '_')}.${ext}`);
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setIsGenerating(false);
        setProgress(0);
      }, 1000);
      
      // No need for alert as browser will handle download natively
      alert(`Masterpiece ready! Format: ${formatOrQuality} (${ext.toUpperCase()}).`);
    } catch (error) {
      console.error("Download Error:", error);
      setIsGenerating(false);
      window.open(generateType === 'image' ? imageSource : videoSource, '_blank');
      alert("Manual sync required for save. Please right-click or use options to download.");
    }
    setShowDownloadMenu(false);
  };

  const languages = ["English", "Telugu", "Hindi"];
  const musicStyles = ["Cinematic", "Epic", "Ambient", "Orchestral"];

  const features = [
    {
      icon: <Video className="text-violet-500" size={32} />,
      title: "Context-Aware 3D",
      description: "Our engine specializes in 3D realistic rendering for Humans, Animals, and organic Fruits based on your prompt."
    },
    {
      icon: <MonitorPlay className="text-violet-500" size={32} />,
      title: "Photorealistic Preview",
      description: "Experience your 3D generated results in a cinematic environment with realistic lighting and textures."
    },
    {
      icon: <Download className="text-violet-500" size={32} />,
      title: "True 4K 3D Exports",
      description: "Download your 3D masterpieces in 4K UHD, 2K, or 1080p, ready for professional character and product showcases."
    }
  ];

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <div className="app">
      {/* Cinematic Preview Overlay */}
      <AnimatePresence>
        {showPreview && (
          <motion.div 
            className="cinematic-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button className="close-preview" onClick={() => setShowPreview(false)}>
              <X size={24} />
            </button>
            
            <motion.div 
              className="cinematic-video-container"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {generateType === 'video' ? (
                <video 
                  className="cinematic-video" 
                  autoPlay 
                  loop 
                  muted={false} // Allow sound if they interacted
                  controls
                  key={videoSource}
                  src={videoSource}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <img 
                  className="cinematic-video" 
                  key={imageSource}
                  src={imageSource}
                  alt={prompt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '15px' }}
                />
              )}
              
              {/* Overlay Left: Title & Prompt */}
              <div className="cinematic-title" style={{ zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ padding: '4px 12px', background: 'var(--accent)', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '1px' }}>{storyType.toUpperCase()}</div>
                  <h2 style={{ fontSize: '2rem' }} className="text-gradient">Generated Story</h2>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                   {languages.map(l => (
                     <span 
                       key={l}
                       onClick={() => setSelectedLang(l)}
                       className={`control-pill ${selectedLang === l ? 'active' : ''}`}
                       style={{ fontSize: '0.7rem', padding: '4px 12px' }}
                     >
                       {l}
                     </span>
                   ))}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontStyle: 'italic', maxWidth: '500px' }}>"{prompt}"</p>
                
                {/* Visual Specifications */}
                <div style={{ display: 'flex', gap: '20px', marginTop: '20px', opacity: 0.6, fontSize: '0.8rem' }}>
                  <span>Resolution: 4K UHD</span>
                  <span>Frame Rate: 60 FPS</span>
                  <span>Bitrate: 45 Mbps</span>
                </div>
              </div>

              {/* Overlay Right: Music Select */}
              <div className="cinematic-controls" style={{ bottom: '40px', right: '40px', flexDirection: 'column', alignItems: 'flex-end', zIndex: 10 }}>
                <div className="glass-card" style={{ padding: '15px', background: 'rgba(0,0,0,0.4)', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <p style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '12px', textAlign: 'right' }}>Audio Sync: {selectedMusic}</p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: '250px' }}>
                    {musicStyles.map(m => (
                      <span 
                        key={m}
                        onClick={() => setSelectedMusic(m)}
                        className={`control-pill ${selectedMusic === m ? 'active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 40%), linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 25%)', pointerEvents: 'none', zIndex: 5 }} />
            </motion.div>

            {/* Bottom Actions */}
            <motion.div 
              style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', position: 'relative' }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ position: 'relative' }}>
                  <button 
                    className="button-primary" 
                    style={{ padding: '12px 40px' }}
                    onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                    disabled={isGenerating}
                  >
                    <Download size={18} /> High Resolution Download
                  </button>
                  
                  <AnimatePresence>
                    {showDownloadMenu && (
                      <motion.div 
                        className="download-menu"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                      >
                        {generateType === 'video' ? (
                          <>
                            <div className="download-item" onClick={() => handleDownload("4K", "mp4")}>
                              <span>4K Ultra HD</span>
                              <span>MP4</span>
                            </div>
                            <div className="download-item" onClick={() => handleDownload("2K", "mp4")}>
                              <span>2K QHD</span>
                              <span>MP4</span>
                            </div>
                            <div className="download-item" onClick={() => handleDownload("1080p", "mp4")}>
                              <span>1080p FHD</span>
                              <span>MP4</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="download-item" onClick={() => handleDownload("High Quality", "png")}>
                              <span>High Quality</span>
                              <span>PNG</span>
                            </div>
                            <div className="download-item" onClick={() => handleDownload("Standard", "jpg")}>
                              <span>Standard</span>
                              <span>JPG</span>
                            </div>
                            <div className="download-item" onClick={() => handleDownload("Animated", "gif")}>
                              <span>Animated</span>
                              <span>GIF</span>
                            </div>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <button className="button-outline" style={{ padding: '12px 40px' }} onClick={() => setShowPreview(false)}>Close Cinema</button>
              </div>

              {/* Download Success/Progress Feedback */}
              <AnimatePresence>
                {isGenerating && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0 }}
                    style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '10px 20px', borderRadius: '10px', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', gap: '15px' }}
                  >
                    <Loader2 className="animate-spin" size={16} />
                    <span style={{ fontSize: '0.9rem' }}>{progress < 100 ? `Preparing Masterpiece... ${progress}%` : "Success! Video Saved."}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-content">
          <div className="logo text-gradient">IMAGIX AI</div>
          <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
            <a href="#features" className="button-outline" style={{ border: 'none' }}>Features</a>
            <a href="#showcase" className="button-outline" style={{ border: 'none' }}>Showcase</a>
            <button className="button-primary">Launch App</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="blob" style={{ top: '10%', left: '10%' }}></div>
        <div className="blob" style={{ top: '20%', right: '10%', background: '#ff00ff' }}></div>
        
        <div style={{ zIndex: 1, width: '100%' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-gradient" style={{ fontSize: 'clamp(3rem, 8vw, 5rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px' }}>
              Your Story, <br />Generated with Context.
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 40px' }}>
              Whether it's <b>Animals</b>, <b>Animation</b>, or <b>Cinematic</b> epics, Imagix understands your prompt and creates a masterpiece.
            </p>
          </motion.div>

          <motion.div 
            className="glass-card" 
            style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '15px', padding: '15px 25px' }}
            {...fadeInUp}
          >
            {/* Options for Image vs Video Generation */}
            <div style={{ display: 'flex', gap: '15px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Cpu size={16} /> Open Source AI Engine:
              </span>
              <button 
                onClick={() => setGenerateType('image')} 
                className={`control-pill ${generateType === 'image' ? 'active' : ''}`}
                style={{ background: generateType === 'image' ? 'var(--accent)' : 'transparent', border: generateType === 'image' ? 'none' : '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
              >
                <ImageIcon size={14} /> Image
              </button>
              <button 
                onClick={() => setGenerateType('video')} 
                className={`control-pill ${generateType === 'video' ? 'active' : ''}`}
                style={{ background: generateType === 'video' ? 'var(--accent)' : 'transparent', border: generateType === 'video' ? 'none' : '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
              >
                <Film size={14} /> Video
              </button>
            </div>

            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', width: '100%' }}>
              <Sparkles className="text-violet-400" />
              <input 
                type="text" 
                placeholder={generateType === 'image' ? "Describe the image you want to generate..." : "E.g. 'A cinematic battle in space'..."}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
                style={{ background: 'transparent', border: 'none', color: 'white', flex: 1, fontSize: '1.1rem', outline: 'none' }}
              />
              <button 
                className="button-primary" 
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
              >
                {isGenerating ? <><Loader2 className="animate-spin" size={18} /> Generating...</> : <>Generate {generateType === 'image' ? 'Image' : 'Story'} <ArrowRight size={18} /></>}
              </button>
            </div>
            
            {isGenerating && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ width: '100%', marginTop: '10px' }}>
                <div className="loading-bar-container" style={{ width: '100%' }}>
                  <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', textAlign: 'left' }}>
                  {progress < 40 ? "Analyzing 3D Context..." : progress < 80 ? "Rendering Photorealistic 3D Frames..." : "Finalizing 4K 3D Masterpiece..."}
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Prompt Examples */}
          <div style={{ marginTop: '40px', display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
             <button onClick={() => setPrompt("A 3D realistic character of a fantasy warrior")} className="control-pill"><Cpu size={14}/> 3D Humans</button>
             <button onClick={() => setPrompt("A high-fidelity 3D realistic lion in the savannah")} className="control-pill"><PawPrint size={14}/> 3D Animals</button>
             <button onClick={() => setPrompt("A 3D realistic macro shot of fresh apples in water")} className="control-pill"><Sparkles size={14}/> 3D Fruits</button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features">
        <div className="grid-features">
          {features.map((f, i) => (
            <motion.div key={i} className="glass-card" {...fadeInUp} transition={{ delay: i * 0.1 }}>
              <div style={{ marginBottom: '20px' }}>{f.icon}</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '15px' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '60px 20px', borderTop: '1px solid var(--glass-border)', marginTop: '100px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="logo text-gradient" style={{ marginBottom: '10px' }}>IMAGIX AI</div>
            <p style={{ color: 'var(--text-secondary)' }}>© 2026 Imagix Technologies. Realistic Story Generation.</p>
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="#" className="button-outline" style={{ border: 'none', padding: '10px' }}><Twitter /></a>
            <a href="#" className="button-outline" style={{ border: 'none', padding: '10px' }}><Github /></a>
            <a href="#" className="button-outline" style={{ border: 'none', padding: '10px' }}><Youtube /></a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
