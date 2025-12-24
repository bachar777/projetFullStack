import { useEffect, useState } from "react"
import axios from "axios"
import "./Home.css"

const API_URL = `${import.meta.env.VITE_API_URL}`

export default function Home() {
    const [movies, setMovies] = useState([])
    const [form, setForm] = useState({
        title: "",
        genre: "",
        year: "",
        rating: "",
        director: "",
        duration: "",
        isFavorite: false,
        watchStatus: "to-watch"
    })
    const [editingId, setEditingId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [filterGenre, setFilterGenre] = useState("all")
    const [activeTab, setActiveTab] = useState("all")

    const fetchMovies = async () => {
        setLoading(true)
        try {
            const res = await axios.get(API_URL)
            setMovies(res.data)
        } catch (error) {
            console.error("Error fetching movies:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMovies()
    }, [])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!form.title || !form.genre || !form.year) {
            alert("Please fill in at least Title, Genre, and Year")
            return
        }

        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form)
                setEditingId(null)
            } else {
                await axios.post(API_URL, form)
            }

            setForm({ 
                title: "", 
                genre: "", 
                year: "", 
                rating: "", 
                director: "", 
                duration: "", 
                isFavorite: false, 
                watchStatus: "to-watch" 
            })
            fetchMovies()
        } catch (error) {
            console.error("Error saving movie:", error)
        }
    }

    const handleEdit = (movie) => {
        setForm({
            ...movie,
            isFavorite: movie.isFavorite || false,
            watchStatus: movie.watchStatus || "to-watch"
        })
        setEditingId(movie._id)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this movie?")) return
        try {
            await axios.delete(`${API_URL}/${id}`)
            fetchMovies()
        } catch (error) {
            console.error("Error deleting movie:", error)
        }
    }

    const handleCancelEdit = () => {
        setEditingId(null)
        setForm({ 
            title: "", 
            genre: "", 
            year: "", 
            rating: "", 
            director: "", 
            duration: "", 
            isFavorite: false, 
            watchStatus: "to-watch" 
        })
    }

    const genres = [...new Set(movies.map(m => m.genre))].sort()
    
    const filteredMovies = movies.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            movie.director?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesGenre = filterGenre === "all" || movie.genre === filterGenre
        const matchesTab = activeTab === "all" || 
                          (activeTab === "favorites" && movie.isFavorite) ||
                          (activeTab === "to-watch" && movie.watchStatus === "to-watch") ||
                          (activeTab === "watched" && movie.watchStatus === "watched")
        return matchesSearch && matchesGenre && matchesTab
    })

    const favoritesCount = movies.filter(m => m.isFavorite).length
    const toWatchCount = movies.filter(m => m.watchStatus === "to-watch").length
    const watchedCount = movies.filter(m => m.watchStatus === "watched").length

    return (
        <div className="page">
            <div className="header-section">
                <h1 className="title">🎬 Movie Manager</h1>
                <p className="subtitle">Manage your movie collection with ease</p>
            </div>

            {/* Navigation Bar */}
            <nav className="nav-bar">
                <button 
                    className={`nav-btn ${activeTab === "all" ? "active" : ""}`}
                    onClick={() => setActiveTab("all")}
                >
                    <span className="nav-icon">📚</span>
                    <span className="nav-text">All Movies</span>
                    <span className="nav-badge">{movies.length}</span>
                </button>
                <button 
                    className={`nav-btn ${activeTab === "favorites" ? "active" : ""}`}
                    onClick={() => setActiveTab("favorites")}
                >
                    <span className="nav-icon">⭐</span>
                    <span className="nav-text">Favorites</span>
                    <span className="nav-badge">{favoritesCount}</span>
                </button>
                <button 
                    className={`nav-btn ${activeTab === "to-watch" ? "active" : ""}`}
                    onClick={() => setActiveTab("to-watch")}
                >
                    <span className="nav-icon">📝</span>
                    <span className="nav-text">To Watch</span>
                    <span className="nav-badge">{toWatchCount}</span>
                </button>
                <button 
                    className={`nav-btn ${activeTab === "watched" ? "active" : ""}`}
                    onClick={() => setActiveTab("watched")}
                >
                    <span className="nav-icon">✅</span>
                    <span className="nav-text">Watched</span>
                    <span className="nav-badge">{watchedCount}</span>
                </button>
            </nav>

            <form onSubmit={handleSubmit} className="movie-form">
                {editingId && (
                    <div className="edit-banner">
                        <span>✏️ Editing mode</span>
                        <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
                            Cancel
                        </button>
                    </div>
                )}
                
                <div className="form-grid">
                    <input
                        name="title"
                        value={form.title || ""}
                        onChange={handleChange}
                        placeholder="Movie Title *"
                        required
                    />
                    <input
                        name="genre"
                        value={form.genre || ""}
                        onChange={handleChange}
                        placeholder="Genre *"
                        required
                    />
                    <input
                        name="year"
                        value={form.year || ""}
                        onChange={handleChange}
                        placeholder="Year *"
                        type="number"
                        required
                    />
                    <input
                        name="rating"
                        value={form.rating || ""}
                        onChange={handleChange}
                        placeholder="Rating (0-10)"
                        type="number"
                        min="0"
                        max="10"
                        step="0.1"
                    />
                    <input
                        name="director"
                        value={form.director || ""}
                        onChange={handleChange}
                        placeholder="Director"
                    />
                    <input
                        name="duration"
                        value={form.duration || ""}
                        onChange={handleChange}
                        placeholder="Duration (minutes)"
                        type="number"
                    />
                </div>

                {/* New Form Controls */}
                <div className="form-controls">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={form.isFavorite || false}
                            onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
                        />
                        <span>⭐ Mark as Favorite</span>
                    </label>

                    <div className="radio-group">
                        <span className="radio-group-label">Status:</span>
                        <label className="radio-label">
                            <input
                                type="radio"
                                name="watchStatus"
                                value="to-watch"
                                checked={form.watchStatus === "to-watch"}
                                onChange={handleChange}
                            />
                            <span>📝 To Watch</span>
                        </label>
                        <label className="radio-label">
                            <input
                                type="radio"
                                name="watchStatus"
                                value="watched"
                                checked={form.watchStatus === "watched"}
                                onChange={handleChange}
                            />
                            <span>✅ Watched</span>
                        </label>
                    </div>
                </div>

                <button className="submit-btn" type="submit">
                    {editingId ? "✓ Update Movie" : "+ Add Movie"}
                </button>
            </form>

            <div className="filter-section">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by title or director..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                
                <select 
                    value={filterGenre} 
                    onChange={(e) => setFilterGenre(e.target.value)}
                    className="genre-filter"
                >
                    <option value="all">All Genres</option>
                    {genres.map(genre => (
                        <option key={genre} value={genre}>{genre}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading movies...</p>
                </div>
            ) : filteredMovies.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🎥</div>
                    <h2>No movies found</h2>
                    <p>{movies.length === 0 ? "Add your first movie to get started!" : "Try adjusting your filters"}</p>
                </div>
            ) : (
                <>
                    <div className="results-count">
                        Showing {filteredMovies.length} of {movies.length} movies
                    </div>
                    <div className="movie-grid">
                        {filteredMovies.map((movie) => (
                            <div key={movie._id} className="movie-card">
                                <div className="movie-header">
                                    <h2 className="movie-title">
                                        {movie.isFavorite && <span className="fav-star">⭐</span>}
                                        {movie.title}
                                    </h2>
                                    <span className="movie-year">{movie.year}</span>
                                </div>
                                
                                <div className="movie-meta">
                                    <div className="movie-genre">{movie.genre}</div>
                                    <span className={`status-badge ${movie.watchStatus || 'to-watch'}`}>
                                        {(movie.watchStatus === "watched") ? "✅ Watched" : "📝 To Watch"}
                                    </span>
                                </div>
                                
                                <div className="movie-details">
                                    {movie.rating && (
                                        <div className="detail-item">
                                            <span className="detail-icon">⭐</span>
                                            <span>{movie.rating} / 10</span>
                                        </div>
                                    )}
                                    {movie.director && (
                                        <div className="detail-item">
                                            <span className="detail-icon">🎥</span>
                                            <span>{movie.director}</span>
                                        </div>
                                    )}
                                    {movie.duration && (
                                        <div className="detail-item">
                                            <span className="detail-icon">⏱</span>
                                            <span>{movie.duration} min</span>
                                        </div>
                                    )}
                                </div>

                                <div className="actions">
                                    <button className="edit" onClick={() => handleEdit(movie)}>
                                        ✏️ Edit
                                    </button>
                                    <button className="delete" onClick={() => handleDelete(movie._id)}>
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}