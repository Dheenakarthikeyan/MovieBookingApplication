import express from "express";
import cors from "cors";
import crypto from "crypto";
import fs from "fs";
import multer from "multer";
import Razorpay from "razorpay";
import AllMovie from "./data/AllMovie.js";
import AllPopular from "./data/AllPopular.js";
import AllUpcoming from "./data/AllUpcoming.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from 'url';
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Booking from "./models/Booking.js";
import { Movie, PopularMovie, UpcomingMovie } from "./models/Movie.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const JWT_SECRET = "super_secret_movie_key_123"; // In prod, keep in .env

// Allow CORS from frontend (localhost:5173 or others)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Setup static folder for uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use("/uploads", express.static(uploadDir));

// Configure Multer Storage for Profile Images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + ext);
  }
});
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Initialize Razorpay (with dummy credentials for fallback/local test)
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_CinemaxFakeID123",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "CinemaxFakeSecret123"
});

const port = 3000;

// Seed Database function
const seedDatabase = async () => {
  try {
    const movieCount = await Movie.countDocuments();
    if (movieCount === 0) {
      await Movie.insertMany(AllMovie);
      console.log("Seeded AllMovies to MongoDB 🌱");
    }

    const popularCount = await PopularMovie.countDocuments();
    if (popularCount === 0) {
      await PopularMovie.insertMany(AllPopular);
      console.log("Seeded AllPopular to MongoDB 🌱");
    }

    const upcomingCount = await UpcomingMovie.countDocuments();
    if (upcomingCount === 0) {
      await UpcomingMovie.insertMany(AllUpcoming);
      console.log("Seeded AllUpcoming to MongoDB 🌱");
    }

    // Seed Admin User
    const adminUser = await User.findOne({ email: "admin@movie.com" });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      const newAdmin = new User({
        name: "Admin User",
        email: "admin@movie.com",
        password: hashedPassword,
        role: 1
      });
      await newAdmin.save();
      console.log("Seeded Admin User 🌱");
    }
  } catch (error) {
    console.error("Error seeding database:", error.message);
  }
};

// Connect to MongoDB and seed
connectDB().then(() => {
  seedDatabase();
});

// Middleware to verify JWT Token
const authenticateJWT = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Access Denied ❌" });

  jwt.verify(token, JWT_SECRET, async (err, decodedUser) => {
    if (err) return res.status(403).json({ message: "Invalid Token ❌" });
    try {
      const user = await User.findById(decodedUser.id);
      if (!user) return res.status(404).json({ message: "User not found ❌" });
      req.user = user;
      next();
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
};

/* --- AUTHENTICATION ROUTES --- */

app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "All fields are required" });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ name, email, password: hashedPassword });
        await user.save();
        res.json({ message: "Registration successful 🎉" });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: "Email already exists" });
        }
        res.status(500).json({ error: error.message });
    }
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "All fields are required" });

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        // Update last login details
        user.lastLogin = new Date();
        await user.save();

        // Generate JWT Token with role
        const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ message: "Login successful ✅", token, user: { id: user.id, name: user.name, email: user.email, profileImage: user.profileImage, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


/* --- PASSWORD RESET ROUTES --- */

// Forgot Password — generate reset token and return it
app.post("/forgot-password", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ error: "No account found with that email address" });

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        user.resetToken = resetToken;
        user.resetTokenExpiry = resetTokenExpiry;
        await user.save();

        // In production, send via email. Here we return the token directly for demo.
        res.json({
            message: "Password reset link generated ✅",
            resetToken,  // Return token so frontend can use it
            resetUrl: `http://localhost:5173/reset-password?token=${resetToken}&email=${email}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Reset Password — validate token and update password
app.post("/reset-password", async (req, res) => {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword)
        return res.status(400).json({ error: "All fields are required" });
    if (newPassword.length < 6)
        return res.status(400).json({ error: "Password must be at least 6 characters" });

    try {
        const user = await User.findOne({
            email: email.toLowerCase(),
            resetToken: token,
            resetTokenExpiry: { $gt: new Date() } // token must not be expired
        });

        if (!user) return res.status(400).json({ error: "Invalid or expired reset link. Please request a new one." });

        // Hash and save new password, clear token
        user.password = await bcrypt.hash(newPassword, 10);
        user.resetToken = null;
        user.resetTokenExpiry = null;
        await user.save();

        res.json({ message: "Password reset successfully ✅ You can now sign in." });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload profile photo endpoint
app.post("/upload-profile", authenticateJWT, upload.single("profileImage"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded or file format invalid" });
        }
        
        const userId = req.user.id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: "User not found" });

        // Save relative path: e.g. http://localhost:3000/uploads/profile-12345.jpg
        const imageUrl = `http://localhost:5001/uploads/${req.file.filename}`;
        user.profileImage = imageUrl;
        await user.save();

        res.json({
            message: "Profile image updated successfully ✅",
            profileImage: imageUrl
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create Razorpay Order endpoint
app.post("/create-order", authenticateJWT, async (req, res) => {
    const { amount, currency } = req.body;
    if (!amount) return res.status(400).json({ error: "Amount is required" });

    try {
        const options = {
            amount: Math.round(amount * 100), // Razorpay accepts in paise
            currency: currency || "INR",
            receipt: `receipt_order_${Date.now()}`
        };

        let order;
        try {
            order = await razorpay.orders.create(options);
        } catch (sdkError) {
            console.log("Razorpay SDK call failed (Using mock order fallback for testing):", sdkError.message);
            order = {
                id: `order_mock_${crypto.randomBytes(8).toString("hex")}`,
                amount: options.amount,
                currency: options.currency
            };
        }

        res.json({
            id: order.id,
            amount: order.amount,
            currency: order.currency
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Verify Razorpay Payment endpoint
app.post("/verify-payment", authenticateJWT, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingDetails } = req.body;
    
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: "Payment verification details are missing" });
    }

    try {
        // Verify payment signature
        let signatureIsValid = false;
        if (razorpay.key_id === "rzp_test_CinemaxFakeID123" || String(razorpay_order_id).startsWith("order_mock_")) {
            // Bypass verification for dummy testing key and mock orders
            signatureIsValid = true;
        } else {
            const shasum = crypto.createHmac("sha256", razorpay.key_secret);
            shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
            const digest = shasum.digest("hex");
            signatureIsValid = (digest === razorpay_signature);
        }

        if (!signatureIsValid) {
            return res.status(400).json({ error: "Payment verification failed. Invalid signature." });
        }

        // Signature verified, now save the booking
        const { movieId, date, time, selectedSeats } = bookingDetails;
        const userId = req.user.id;

        if (!movieId || !date || !time || !selectedSeats || selectedSeats.length === 0) {
            return res.status(400).json({ error: "Missing booking details" });
        }

        const bookingsData = selectedSeats.map(seat => ({
            movieId: String(movieId).trim(),
            date,
            time,
            seatNumber: seat,
            userId,
            paymentStatus: "Completed"
        }));

        const result = await Booking.insertMany(bookingsData);

        res.json({ 
            message: "Payment verified and booking saved successfully! 🎉", 
            bookingIds: result.map(r => r._id)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


/* --- MOVIE ROUTES --- */

app.get("/", (req, res) => {
  res.send("Server is running ✅");
});

app.get("/movies", async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/movies/search", async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query) {
      const movies = await Movie.find();
      return res.json(movies);
    }
    
    const results = await Movie.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { genre: { $regex: query, $options: 'i' } },
        { language: { $regex: query, $options: 'i' } }
      ]
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/movies/popular", async (req, res) => {
  try {
    const movies = await PopularMovie.find();
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/movies/upcoming", async (req, res) => {
  try {
    const movies = await UpcomingMovie.find();
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/movies/:id", async (req, res) => {
  try {
    const movieId = Number(req.params.id);
    const movie = await Movie.findOne({ id: movieId });
    if (!movie) return res.status(404).json({ message: "Movie not found ❌" });
    res.json(movie);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* --- BOOKING ROUTES --- */

// Get bookings for a movie
app.get("/bookings/:movieId", async (req, res) => {
    try {
        const movieId = req.params.movieId;
        const bookings = await Booking.find({ movieId });
        
        // Group by date and time
        const bookedSeats = {};
        bookings.forEach(booking => {
            if (!bookedSeats[booking.date]) bookedSeats[booking.date] = {};
            if (!bookedSeats[booking.date][booking.time]) bookedSeats[booking.date][booking.time] = [];
            bookedSeats[booking.date][booking.time].push(booking.seatNumber);
        });

        res.json(bookedSeats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get user specific bookings
app.get("/my-bookings", authenticateJWT, async (req, res) => {
    try {
        const userId = req.user.id;
        const bookings = await Booking.find({ userId });
        
        // Attach movie basic details to each booking for frontend
        const detailedBookings = bookings.map(b => {
            const movie = AllMovie.find(m => m.id == b.movieId);
            return {
                id: b.id, // virtual getter for _id string
                movieId: b.movieId,
                date: b.date,
                time: b.time,
                seatNumber: b.seatNumber,
                userId: b.userId,
                paymentStatus: b.paymentStatus,
                movieTitle: movie ? movie.title : "Unknown Movie",
                movieImage: movie ? movie.movieImage : "",
                trailer: movie ? movie.trailer : "",
                genre: movie ? movie.genre : [],
                rating: movie ? movie.rating : 0,
                language: movie ? movie.language : "",
                duration: movie ? movie.duration : ""
            };
        });
        
        res.json(detailedBookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Admin Route to get ALL bookings
app.get("/admin/bookings", authenticateJWT, async (req, res) => {
    try {
        if (req.user.role !== 1) {
             return res.status(403).json({ error: "Access Denied: Admins Only" });
        }
        
        const bookings = await Booking.find().populate("userId");
        
        const detailedBookings = bookings.map(b => {
            const movie = AllMovie.find(m => m.id == b.movieId);
            return {
                id: b.id,
                movieId: b.movieId,
                date: b.date,
                time: b.time,
                seatNumber: b.seatNumber,
                userId: b.userId ? b.userId.id : null,
                userName: b.userId ? b.userId.name : "Unknown User",
                userEmail: b.userId ? b.userId.email : "Unknown Email",
                paymentStatus: b.paymentStatus,
                movieTitle: movie ? movie.title : "Unknown Movie"
            };
        });
        
        res.json(detailedBookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Admin Route to get ALL users with ticket purchase count and login details
app.get("/admin/users", authenticateJWT, async (req, res) => {
    try {
        if (req.user.role !== 1) {
             return res.status(403).json({ error: "Access Denied: Admins Only" });
        }

        const users = await User.find().sort({ createdAt: -1 });
        
        const usersWithTickets = await Promise.all(users.map(async u => {
            const ticketCount = await Booking.countDocuments({ userId: u._id });
            return {
                id: u._id,
                name: u.name,
                email: u.email,
                role: u.role || 0,
                lastLogin: u.lastLogin,
                createdAt: u.createdAt,
                profileImage: u.profileImage,
                ticketCount
            };
        }));

        res.json(usersWithTickets);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Admin Route to update a user's role
app.put("/admin/users/:id/role", authenticateJWT, async (req, res) => {
    try {
        if (req.user.role !== 1) {
             return res.status(403).json({ error: "Access Denied: Admins Only" });
        }

        const { role } = req.body;
        if (role === undefined) return res.status(400).json({ error: "Role is required" });

        const userToUpdate = await User.findById(req.params.id);
        if (!userToUpdate) return res.status(404).json({ error: "User not found" });

        // Prevent self-demotion
        if (String(req.user._id) === String(req.params.id) && Number(role) !== 1) {
             return res.status(400).json({ error: "You cannot demote yourself from Admin" });
        }

        userToUpdate.role = Number(role);
        await userToUpdate.save();

        res.json({ message: "User role updated successfully ✅", role: userToUpdate.role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Save a booking (Requires JWT authentication)
app.post("/bookings", authenticateJWT, async (req, res) => {
    try {
        let { movieId, date, time, selectedSeats, paymentStatus } = req.body;
        const userId = req.user.id;
        
        // Trim movieId if it's a string
        if (typeof movieId === 'string') movieId = movieId.trim();

        if (!movieId || !date || !time || !selectedSeats || selectedSeats.length === 0) {
            console.log("Booking failed: Missing fields", { movieId, date, time, selectedSeats });
            return res.status(400).json({ error: "Missing fields" });
        }

        const bookingsData = selectedSeats.map(seat => ({
            movieId,
            date,
            time,
            seatNumber: seat,
            userId,
            paymentStatus: paymentStatus || 'Completed'
        }));

        await Booking.insertMany(bookingsData);
        res.json({ message: "Booking saved successfully with payment" });
    } catch (err) {
        console.error("Database error during booking:", err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${port}`);
});
