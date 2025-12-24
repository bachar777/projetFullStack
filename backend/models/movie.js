const mongoose = require('mongoose')

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    genre: {
      type: String,
      required: true,
      trim: true
    },
    year: {
      type: Number,
      required: true
    },
    rating: {
      type: Number,
      min: 0,
      max: 10
    },
    director: {
      type: String,
      trim: true
    },
    duration: {
      type: Number
    },


    isFavorite: {
      type: Boolean,
      default: false
    },
    watchStatus: {
      type: String,
      enum: ['to-watch', 'watched'],
      default: 'to-watch'
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Movie', movieSchema)
