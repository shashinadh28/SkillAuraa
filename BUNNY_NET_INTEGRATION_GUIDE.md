# 🐰 **Bunny.net Video Streaming Integration Guide**
*Complete End-to-End Video Solution - From Upload to Worldwide Streaming*

---

## 🎯 **What is Bunny.net?**

Bunny.net is a **global Content Delivery Network (CDN)** that provides:
- ✅ **Video streaming** to users worldwide
- ✅ **Adaptive bitrate streaming** (quality adjusts to connection)
- ✅ **Global edge servers** (fast delivery everywhere)
- ✅ **Video encoding** (converts any format to web-optimized)
- ✅ **Analytics** (view counts, engagement metrics)
- ✅ **99.9% uptime** guarantee
- ✅ **Cost-effective** pricing (much cheaper than competitors)

---

## 🌍 **How Video Streaming Works in Your Platform**

### **The Complete Journey:**

```mermaid
graph LR
    A[Tutor Uploads Video] --> B[Your Next.js App]
    B --> C[Bunny.net API]
    C --> D[Bunny.net Processing]
    D --> E[Global CDN Distribution]
    E --> F[Student Watches Video]
    F --> G[Analytics Tracking]
```

### **Step-by-Step Process:**

1. **📤 Upload**: Tutor uploads MP4 file through your interface
2. **🔄 Processing**: Bunny.net encodes video for web streaming
3. **📡 Distribution**: Video distributed to 114+ global edge servers
4. **🎥 Streaming**: Student watches via adaptive HLS streaming
5. **📊 Analytics**: Real-time viewing data collected

---

## 🔧 **Technical Architecture**

### **Your App Components:**

```
📁 Your E-Learning Platform
├── 🎨 Frontend (React/Next.js)
│   ├── VideoUpload.tsx      # Upload interface
│   ├── BunnyVideoPlayer.tsx # Video player
│   └── Course pages         # Display videos
├── 🔧 Backend (API Routes)
│   ├── /api/bunny/upload.ts # Handle uploads
│   └── /api/bunny/video/    # Video metadata
└── 🐰 Bunny.net Integration
    ├── Stream Library       # Video storage
    ├── CDN Network         # Global delivery
    └── Analytics Dashboard # Usage stats
```

### **Data Flow:**

```javascript
// 1. User uploads video file
File (MP4) → Your App → Bunny.net API

// 2. Bunny.net processes and returns
Video ID ← Bunny.net ← Processing Complete

// 3. Your app stores metadata
{
  videoId: "abc123-def456",
  title: "Lesson 1: Introduction",
  duration: 300,
  thumbnail: "https://...",
  playlistUrl: "https://vz-xxx.b-cdn.net/abc123/playlist.m3u8"
}

// 4. Student watches video
Student → Your Player → Bunny CDN → Video Stream
```

---

## 🚀 **Step-by-Step Integration**

### **STEP 1: Bunny.net Account Setup**

#### 1.1 Create Account
1. **Visit**: [https://bunny.net](https://bunny.net)
2. **Sign Up**: Use business email
3. **Verify Email**: Check inbox and verify
4. **Complete Profile**: Add business details

#### 1.2 Create Video Library
1. **Dashboard** → **Stream** → **Create Video Library**
2. **Settings**:
   ```
   Library Name: "E-Learning Videos"
   Storage Region: "Auto" (or closest to users)
   Encoding Preset: "Standard"
   Thumbnail Generation: "Enabled"
   ```
3. **Click "Create Library"**

#### 1.3 Get API Credentials
1. **Click your library** → **API** tab
2. **Copy these values**:
   ```
   Library ID: 481805 (example)
   Access Key: 062ff709-1c6b-4761-adaa-22aeaeb1-15d1-45d4
   ```

### **STEP 2: Environment Configuration**

Update your `.env.local`:

```env
# Bunny.net Stream Configuration
BUNNY_STREAM_ACCESS_KEY=your_access_key_here
BUNNY_STREAM_LIBRARY_ID=your_library_id_here
NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID=your_library_id_here
```

### **STEP 3: Upload API Implementation**

Your upload API (`/api/bunny/upload.ts`) works like this:

```javascript
// 1. Receive file from frontend
const formData = new FormData();
formData.append('video', file);

// 2. Create video in Bunny.net
const createResponse = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos`, {
  method: 'POST',
  headers: {
    'AccessKey': process.env.BUNNY_STREAM_ACCESS_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: videoTitle,
  }),
});

// 3. Get video ID
const { guid: videoId } = await createResponse.json();

// 4. Upload file to Bunny.net
const uploadResponse = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`, {
  method: 'PUT',
  headers: {
    'AccessKey': process.env.BUNNY_STREAM_ACCESS_KEY,
  },
  body: videoBuffer,
});

// 5. Return video ID to frontend
return { videoId, status: 'success' };
```

### **STEP 4: Video Player Implementation**

Your video player (`BunnyVideoPlayer.tsx`) streams like this:

```javascript
// 1. Build playlist URL
const playlistUrl = `https://vz-${libraryId}.b-cdn.net/${videoId}/playlist.m3u8`;

// 2. Create video player
<video
  controls
  autoPlay
  src={playlistUrl}
  poster={thumbnailUrl}
  onLoadStart={() => console.log('Video loading started')}
  onCanPlay={() => console.log('Video ready to play')}
>
  Your browser does not support video playback.
</video>

// 3. Bunny.net handles:
// - Adaptive bitrate streaming
// - Global CDN delivery
// - Cross-browser compatibility
```

---

## 🎥 **How Video Processing Works**

### **When You Upload a Video:**

1. **📤 Upload Initiated**:
   ```javascript
   // Your app sends video to Bunny.net
   POST https://video.bunnycdn.com/library/481805/videos
   {
     "title": "Lesson 1: Introduction to React"
   }
   ```

2. **🔄 Bunny.net Processing**:
   - **Creates video entry** (returns Video ID)
   - **Receives video file** (PUT request with file data)
   - **Starts encoding process**:
     - Converts to **H.264/H.265** codecs
     - Creates **multiple quality levels**:
       - 720p (1 Mbps)
       - 480p (500 Kbps)  
       - 360p (250 Kbps)
     - Generates **thumbnail images**
     - Creates **HLS playlist** (.m3u8)

3. **📡 Global Distribution**:
   - **Uploads to CDN edge servers**:
     - 🇺🇸 United States (multiple locations)
     - 🇪🇺 Europe (London, Frankfurt, Paris)
     - 🇦🇺 Asia-Pacific (Sydney, Tokyo, Singapore)
     - 🇧🇷 South America (São Paulo)
     - 🇿🇦 Africa (Johannesburg)
   - **Total: 114+ edge locations worldwide**

4. **✅ Ready for Streaming**:
   ```javascript
   // Video accessible via:
   https://vz-686607d9-dcc.b-cdn.net/abc123-def456/playlist.m3u8
   ```

### **Video File Structure After Processing:**

```
📁 Video ID: abc123-def456
├── 📄 playlist.m3u8          # Master playlist
├── 📁 720p/
│   ├── segment001.ts         # Video chunks
│   ├── segment002.ts
│   └── playlist.m3u8         # Quality playlist
├── 📁 480p/
│   └── ... (same structure)
├── 📁 360p/
│   └── ... (same structure)
└── 🖼️ thumbnails/
    ├── thumbnail_001.jpg     # Generated thumbnails
    └── thumbnail_002.jpg
```

---

## 🌐 **How Students Watch Videos Worldwide**

### **Adaptive Streaming Process:**

1. **📱 Student Clicks Play**:
   ```javascript
   // Browser requests master playlist
   GET https://vz-xxx.b-cdn.net/abc123/playlist.m3u8
   ```

2. **🔍 Bunny.net Analyzes**:
   - **Student's location** (finds nearest edge server)
   - **Internet speed** (automatic detection)
   - **Device capabilities** (mobile vs desktop)

3. **🎯 Optimal Server Selection**:
   ```
   Student in New York → NYC Edge Server (5ms latency)
   Student in London   → London Edge Server (3ms latency)
   Student in Tokyo    → Tokyo Edge Server (8ms latency)
   ```

4. **📺 Quality Adaptation**:
   ```
   Fast connection  → 720p HD quality
   Medium connection → 480p standard quality  
   Slow connection  → 360p optimized quality
   ```

5. **🔄 Real-time Adjustment**:
   - **Connection improves** → Upgrades to higher quality
   - **Connection degrades** → Downgrades to prevent buffering
   - **Seamless switching** → No interruption to viewing

### **Global Performance Examples:**

```
🇺🇸 New York Student:
├── Server: NYC Edge (5ms latency)
├── Quality: 720p (2 Mbps connection)
└── Experience: Instant start, no buffering

🇬🇧 London Student:  
├── Server: London Edge (3ms latency)
├── Quality: 480p (1 Mbps connection)
└── Experience: Quick start, smooth playback

🇯🇵 Tokyo Student:
├── Server: Tokyo Edge (8ms latency)
├── Quality: 720p (10 Mbps connection)
└── Experience: HD quality, perfect streaming

🇧🇷 São Paulo Student:
├── Server: Brazil Edge (12ms latency)
├── Quality: 360p (500 Kbps connection)
└── Experience: Optimized for mobile, no buffering
```

---

## 📊 **Analytics and Monitoring**

### **What Bunny.net Tracks:**

```javascript
// Real-time metrics available:
{
  "views": 1247,                    // Total video views
  "watchTime": 125670,              // Total watch time (seconds)
  "uniqueViewers": 892,             // Unique users
  "averageWatchTime": "78%",        // Completion rate
  "topCountries": [                 // Geographic data
    "United States: 35%",
    "United Kingdom: 18%",
    "Canada: 12%"
  ],
  "deviceBreakdown": {              // Device analytics
    "mobile": "45%",
    "desktop": "40%",
    "tablet": "15%"
  },
  "qualityDistribution": {          // Quality preferences
    "720p": "60%",
    "480p": "30%",
    "360p": "10%"
  }
}
```

### **Access Analytics:**

1. **Bunny.net Dashboard**:
   - **Stream** → **Your Library** → **Analytics**
   - **Real-time graphs** and statistics

2. **API Access** (for your admin dashboard):
   ```javascript
   // Get video statistics
   GET https://video.bunnycdn.com/library/481805/videos/abc123/statistics
   
   // Response includes detailed metrics
   ```

---

## 🔧 **Advanced Features**

### **Video Security:**

```javascript
// 1. Signed URLs (expire after time)
const signedUrl = generateSignedUrl(videoId, expiresIn: 3600); // 1 hour

// 2. Domain restrictions
const allowedDomains = [
  'your-elearning-site.com',
  'localhost:3000'
];

// 3. Geographic restrictions
const allowedCountries = ['US', 'CA', 'GB', 'AU'];
```

### **Custom Player Options:**

```javascript
// Advanced player configuration
<BunnyVideoPlayer
  videoId="abc123"
  autoplay={true}
  muted={false}
  loop={false}
  startTime={30}              // Start at 30 seconds
  endTime={300}               // End at 5 minutes
  watermark={true}            // Add your logo
  analytics={true}            // Track engagement
  subtitles={['en', 'es']}    // Multiple languages
  playbackSpeeds={[0.5, 1, 1.25, 1.5, 2]} // Speed controls
/>
```

### **Thumbnail Generation:**

```javascript
// Bunny.net automatically generates:
{
  "thumbnails": [
    "https://vz-xxx.b-cdn.net/abc123/thumbnail_001.jpg", // 5% mark
    "https://vz-xxx.b-cdn.net/abc123/thumbnail_002.jpg", // 25% mark
    "https://vz-xxx.b-cdn.net/abc123/thumbnail_003.jpg", // 50% mark
    "https://vz-xxx.b-cdn.net/abc123/thumbnail_004.jpg", // 75% mark
    "https://vz-xxx.b-cdn.net/abc123/thumbnail_005.jpg"  // 95% mark
  ]
}

// Use in your course cards:
<img src={`https://vz-xxx.b-cdn.net/${videoId}/thumbnail_003.jpg`} />
```

---

## 💰 **Pricing and Costs**

### **Bunny.net Pricing (Very Affordable):**

```
📊 Video Storage:
├── First 500 GB: $0.01/GB/month
├── Next 500 GB: $0.008/GB/month  
└── Above 1TB: $0.006/GB/month

📡 Video Streaming:
├── North America/Europe: $0.005/GB
├── Asia/Oceania: $0.008/GB
└── Other regions: $0.012/GB

🎥 Video Processing:
├── HD encoding: $0.002/minute
├── 4K encoding: $0.008/minute
└── Thumbnail generation: Free
```

### **Cost Examples:**

```
📚 Small Course (10 hours of content):
├── Storage (50GB): $0.50/month
├── 1,000 students watching: $25/month
└── Total: ~$25.50/month

📚 Large Platform (1,000 hours of content):
├── Storage (500GB): $5/month  
├── 10,000 students watching: $250/month
└── Total: ~$255/month

💡 Compare to competitors:
├── AWS CloudFront: 3-5x more expensive
├── Vimeo Pro: $75/month (limited features)
└── YouTube (ads required): Free but no control
```

---

## 🛠️ **Testing and Debugging**

### **Test Video Upload:**

```bash
# 1. Test Bunny.net connection
node scripts/test-bunny-connection.js

# Expected output:
✅ Bunny.net API connection successful
✅ Library ID: 481805 is valid
✅ Access key is working
```

### **Test Video Streaming:**

```javascript
// 1. Upload a small test video (< 50MB)
// 2. Check console logs:
✅ Video upload started
✅ Video created with ID: abc123-def456
✅ File uploaded successfully
✅ Processing started

// 3. Wait for processing (1-5 minutes)
// 4. Test playback:
✅ Playlist URL accessible
✅ Video plays in browser
✅ Quality adaptation working
```

### **Debug Common Issues:**

```javascript
// Issue 1: Upload fails
❌ Error: 401 Unauthorized
✅ Fix: Check BUNNY_STREAM_ACCESS_KEY

// Issue 2: Video won't play
❌ Error: CORS blocked
✅ Fix: Add domain to Bunny.net security settings

// Issue 3: Slow streaming
❌ Slow video loading
✅ Fix: Check CDN edge server selection

// Issue 4: Processing stuck
❌ Video stuck in processing
✅ Fix: Check file format (use MP4), file size (< 5GB)
```

---

## 🚀 **Production Optimization**

### **Best Practices:**

1. **File Optimization**:
   ```javascript
   // Recommended upload settings:
   {
     format: 'MP4',
     codec: 'H.264',
     resolution: '1920x1080', // Max
     bitrate: '2000 kbps',    // For 1080p
     audioCodec: 'AAC',
     audioQuality: '128 kbps'
   }
   ```

2. **Preload Optimization**:
   ```javascript
   // Preload video metadata for faster starts
   <video preload="metadata" />
   
   // Preload thumbnails
   <link rel="preload" as="image" href={thumbnailUrl} />
   ```

3. **Error Handling**:
   ```javascript
   // Robust error handling
   <video
     onError={(e) => {
       console.error('Video error:', e);
       // Fallback to different quality or show error message
     }}
     onLoadedData={() => console.log('Video ready')}
   />
   ```

### **Performance Monitoring:**

```javascript
// Track video performance in your analytics
{
  "videoId": "abc123",
  "loadTime": 1.2,        // Seconds to start playing
  "bufferEvents": 0,      // Number of buffering events
  "qualityChanges": 2,    // Adaptive quality switches
  "completionRate": 0.85, // How much user watched
  "userLocation": "US-NY", // For CDN optimization
}
```

---

## 🌟 **Success Metrics**

### **Your Platform Should Achieve:**

```
🎯 Performance Targets:
├── Video start time: < 2 seconds
├── Buffering events: < 1% of playback time
├── Global availability: 99.9% uptime
└── Quality adaptation: Seamless transitions

📊 User Experience:
├── HD quality: 80%+ of viewers
├── Mobile optimization: Perfect on all devices
├── Global reach: Fast streaming worldwide
└── Analytics: Detailed engagement tracking

💰 Cost Efficiency:
├── Storage costs: $0.01/GB/month
├── Streaming costs: $0.005/GB (major regions)
├── No minimum fees: Pay only for usage
└── Scalable: Grows with your platform
```

---

## 🎉 **Congratulations!**

You now have a **professional-grade video streaming platform** powered by Bunny.net! 

**Your students worldwide can enjoy:**
- ✅ **Instant video loading** (< 2 seconds)
- ✅ **HD quality streaming** with adaptive bitrate
- ✅ **Global CDN delivery** (114+ edge servers)
- ✅ **Mobile-optimized playback** on any device
- ✅ **Zero buffering** with quality adaptation
- ✅ **Professional analytics** and insights

**Ready to compete with major e-learning platforms like Udemy and Coursera!** 🚀🎓

