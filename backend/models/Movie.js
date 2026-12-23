import mongoose from "mongoose";

const movieSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  language: {
    type: String
  },
  genre: {
    type: [String]
  },
  duration: {
    type: String
  },
  rating: {
    type: Number
  },
  releaseDate: {
    type: String
  },
  price: {
    type: Number
  },
  movieImage: {
    type: String
  },
  description: {
    type: String
  },
  trailer: {
    type: String
  },
  hero: {
    name: String,
    role: String,
    image: String
  },
  heroine: {
    name: String,
    role: String,
    image: String
  },
  sideActors: [{
    name: String,
    role: String,
    image: String
  }]
}, {
  timestamps: true
});

export const Movie = mongoose.model("Movie", movieSchema);

// Clone the schema for PopularMovie to separate collection unique index if any
const popularMovieSchema = movieSchema.clone();
export const PopularMovie = mongoose.model("PopularMovie", popularMovieSchema);

// Clone the schema for UpcomingMovie
const upcomingMovieSchema = movieSchema.clone();
export const UpcomingMovie = mongoose.model("UpcomingMovie", upcomingMovieSchema);
