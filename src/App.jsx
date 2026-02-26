import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";

// --- HOME PAGE (LISTING) ---
// This component renders the main page, which lists the Star Wars ships and allows searching.
const Home = () => {
  // --- STATE VARIABLES ---
  const [starships, setStarships] = useState([]); // Holds the ship data
  const [search, setSearch] = useState(""); // Holds the value of the search input
  const [page, setPage] = useState(1); // Holds the current page number
  const [loading, setLoading] = useState(false); // Shows the loading status while data is being fetched
  const [hasMore, setHasMore] = useState(true); // Checks if there is more data to fetch

  // --- DATA FETCHING FUNCTION ---
  // Fetches ship data from the SWAPI API.
  const fetchShips = async (pageNum, searchTerm, isLoadMore = false) => {
    setLoading(true);
    try {
      const res = await axios.get(`https://swapi.dev/api/starships/?page=${pageNum}&search=${searchTerm}`);
      // When the "Load More" button is clicked, it adds the new data to the existing list.
      if (isLoadMore) {
        setStarships((prev) => [...prev, ...res.data.results]);
      } else {
        setStarships(res.data.results);
      }
      // If the "next" field doesn't come from the API, we understand that there is no more data.
      setHasMore(!!res.data.next);
    } catch (error) {
      console.error("API Error:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchShips(1, "");
  }, []);

  // --- DEBOUNCE EFFECT FOR SEARCH ---
  // Searches 500ms after the user stops typing.
  // This prevents sending a request to the API every time a key is pressed, improving performance.
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setPage(1); // Reset pagination when searching
      fetchShips(1, search, false);
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [search]);

  // --- COMPONENT RENDERING ---
  return (
    <div className="container">
      {/* Star Wars Logo */}
      <div className="logo-container">
        <img src="https://upload.wikimedia.org/wikipedia/commons/6/6c/Star_Wars_Logo.svg" alt="Star Wars" className="main-logo" />
      </div>

      {/* Search Area */}
      <div className="search-wrapper">
        <label className="search-label">Name / Model</label>
        <div className="input-group">
          <input 
            className="search-input"
            placeholder="Name / Model" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="filter-btn">Filter</button>
        </div>
      </div>

      {/* Ship List */}
      <div className="ship-grid">
        {starships.map((ship) => {
          // We get the ship ID from the URL.
          const id = ship.url.split("/")[5];
          return (
            <div key={ship.name} className="ship-card">
              <div className="ship-image-container">
                <img 
                  src="/falcon-star-wars.jpeg"
                  alt={ship.name} 
                  className="ship-image" 
                />
              </div>
              <div className="ship-info">
                <h3>{ship.name}</h3>
                <p><strong>Model:</strong> {ship.model}</p>
                <p><strong>Hyperdrive Rating:</strong> {ship.hyperdrive_rating}</p>
                {/* Link to the detail page */}
                <Link to={`/details/${id}`} className="detail-link">View</Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Load More Button */}
      {hasMore && !loading && (
        <button className="load-more" onClick={() => {
          const next = page + 1;
          setPage(next);
          fetchShips(next, search, true);
        }}>Load More</button>
      )}
      {/* Loading Indicator */}
      {loading && <div className="loading">The Force is loading...</div>}
    </div>
  );
};

// --- DETAILS PAGE ---
// This component shows the details of a selected ship.
const Details = () => {
  // --- HOOKS ---
  const { id } = useParams(); // Gets the ship ID from the URL.
  const navigate = useNavigate(); // Used for programmatic navigation.
  const [ship, setShip] = useState(null); // Holds the ship data.

  // --- DATA FETCHING EFFECT ---
  // This useEffect runs when the component is loaded or the `id` parameter changes.
  // It fetches the details of the relevant ship from SWAPI using the `id` and updates the `ship` state.
  useEffect(() => {
    axios.get(`https://swapi.dev/api/starships/${id}/`)
      .then(res => setShip(res.data))
      .catch(err => console.error(err));
  }, [id]);

  // Shows a loading message until the data is loaded.
  if (!ship) return <div className="loading">Fetching details...</div>;

  // --- COMPONENT RENDERING ---
  return (
    <div className="container detail-view">
      {/* Back Button */}
      <button className="back-btn" onClick={() => navigate(-1)}>← Go Back</button>
      
      {/* Ship Detail Card */}
      <div className="detail-card">
        <h1 className="detail-title">{ship.name}</h1>
        
        <div className="detail-image-box">
           <img 
              src="/falcon-star-wars.jpeg" 
              alt={ship.name} 
              className="ship-image" 
           />
        </div>

        {/* Ship Statistics */}
        <div className="detail-stats">
          <p><strong>Model:</strong> {ship.model}</p>
          <p><strong>Hyperdrive Rating:</strong> {ship.hyperdrive_rating}</p>
          <p><strong>Passengers:</strong> {ship.passengers}</p>
          <p><strong>Max Speed:</strong> {ship.max_atmosphering_speed}</p>
          <p><strong>Manufacturer:</strong> {ship.manufacturer}</p>
          <p><strong>Crew:</strong> {ship.crew}</p>
          <p><strong>Cargo Capacity:</strong> {ship.cargo_capacity}</p>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
// Creates the main routing structure of the application.
export default function App() {
  return (
    <Routes>
      {/* Route for the main page (ship list) */}
      <Route path="/" element={<Home />} />
      {/* Route for the detail page. :id is a dynamic parameter. */}
      <Route path="/details/:id" element={<Details />} />
    </Routes>
  );
}