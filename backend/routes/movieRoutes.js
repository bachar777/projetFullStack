const express = require('express')
const Movie = require('../models/movie')

const router = express.Router()

router.post('/', async (req, res) => {
  try {
    const movie = await Movie.create({
      title: req.body.title,
      genre: req.body.genre,
      year: req.body.year,
      rating: req.body.rating,
      director: req.body.director,
      duration: req.body.duration,
      isFavorite: req.body.isFavorite ?? false,
      watchStatus: req.body.watchStatus ?? 'to-watch'
    })

    res.status(201).json(movie)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 })
    res.json(movies)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id)

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' })
    }

    res.json(movie)
  } catch (error) {
    res.status(400).json({ message: 'Invalid movie ID' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        genre: req.body.genre,
        year: req.body.year,
        rating: req.body.rating,
        director: req.body.director,
        duration: req.body.duration,
        isFavorite: req.body.isFavorite,
        watchStatus: req.body.watchStatus
      },
      {
        new: true,
        runValidators: true
      }
    )

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' })
    }

    res.json(movie)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id)

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' })
    }

    res.json({ message: 'Movie deleted successfully' })
  } catch (error) {
    res.status(400).json({ message: 'Invalid movie ID' })
  }
})

module.exports = router
