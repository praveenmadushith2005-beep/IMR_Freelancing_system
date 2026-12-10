
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
  Search,
  BrainCircuit,
  Clock,
  ArrowUpRight
} from 'lucide-react';

import Navbar from '../../components/common/navbar.jsx';

import '../../styles/marketplace.css';

function Marketplace() {

  // DATABASE DATA STATES

  const [services, setServices] = useState([]);
  const [skillCatalog, setSkillCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // UI STATES

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  // BACKEND API CONNECTION

  useEffect(() => {

    const controller = new AbortController();

    async function loadMarketplace() {

      try {

        setLoading(true);
        setError('');

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/marketplace`,
          {
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error(
            'Failed to load marketplace'
          );
        }

        const data = await response.json();

        if (
          !Array.isArray(data.services) ||
          !Array.isArray(data.skills)
        ) {
          throw new Error(
            'Invalid marketplace data received'
          );
        }

        setServices(data.services);
        setSkillCatalog(data.skills);

      } catch (err) {

        if (err.name !== 'AbortError') {
          setError(err.message);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    loadMarketplace();

    return () => controller.abort();

  }, []);

  // SEARCH AND FILTER LOGIC

  const filtered = services.filter(service => {

    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      `${service.Service_Title || ''} ${
        service.Description || ''
      } ${
        service.freelancer?.Full_Name || ''
      } ${
        service.skill?.Skill_Name || ''
      }`
        .toLowerCase()
        .includes(keyword);

    const matchesSkill =
      !skillFilter ||
      String(service.Skill_ID) === skillFilter;

    return matchesSearch && matchesSkill;

  });

  return (
    <>
      <Navbar />

      <main className="mp-page">

        {/* HERO SECTION */}

        <section className="mp-hero">

          <span>NEURALHIRE MARKETPLACE</span>

          <h1>
            Intelligence,
            <br />
            <strong>on demand.</strong>
          </h1>

          <p>
            Discover professional AI services
            from talented freelancers.
          </p>

        </section>

        {/* SEARCH AND FILTER */}

        <div className="mp-toolbar">

          <div className="bp-search">

            <Search size={20} />

            <input
              type="search"
              aria-label="Search AI services"
              placeholder="Search AI services..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <select
            className="bp-filter"
            aria-label="Filter by AI skill"
            value={skillFilter}
            onChange={e => setSkillFilter(e.target.value)}
          >

            <option value="">
              All AI Skills
            </option>

            {skillCatalog.map(skill => (

              <option
                key={skill.Skill_ID}
                value={skill.Skill_ID}
              >
                {skill.Skill_Name}
              </option>

            ))}

          </select>

        </div>

        {/* LOADING MESSAGE */}

        {loading && (
          <p className="fm-empty">
            Loading AI services...
          </p>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p className="fm-empty" role="alert">
            {error}
          </p>
        )}

        {/* RESULTS COUNT */}

        {!loading && !error && (

          <p className="bp-results">
            {filtered.length} services available
          </p>

        )}

        {/* SERVICE CARDS */}

        {!loading && !error && (

          <section className="mp-grid">

            {filtered.map(service => (

              <article
                className="mp-card"
                key={service.Service_ID}
              >

                <div className="mp-art">

                  <BrainCircuit size={65} />

                </div>

                <span className="fm-status">

                  {service.skill?.Skill_Name ||
                    'AI Service'}

                </span>

                <h2>
                  {service.Service_Title}
                </h2>

                {/* FREELANCER INFORMATION */}

                <div className="mp-freelancer">

                  <div className="dashboard-avatar">

                    {service.freelancer?.Full_Name
                      ?.charAt(0) || 'F'}

                  </div>

                  <div>

                    <strong>
                      {service.freelancer?.Full_Name ||
                        'Unknown Freelancer'}
                    </strong>

                    <p>AI Freelancer</p>

                  </div>

                </div>

                {/* SERVICE PRICE */}

                <div className="mp-price">

                  <small>Starting from</small>

                  <h3>

                    ${Number(
                      service.Base_Price
                    ).toLocaleString()}

                  </h3>

                </div>

                {/* DELIVERY INFORMATION */}

                <div className="fm-delivery">

                  <Clock size={16} />

                  {service.Delivery_Days} days delivery

                </div>

                {/* EXPANDED SERVICE DETAILS */}

                {selectedId === service.Service_ID && (

                  <div className="mp-details">

                    <h3>About this service</h3>

                    <p>
                      {service.Description ||
                        'No description available.'}
                    </p>

                    <h3>About the freelancer</h3>

                    <p>

                      {service.freelancer?.Bio ||
                        'AI professional'}

                    </p>

                    <Link
                      to="/register"
                      className="fm-secondary-btn"
                    >
                      Join NeuralHire
                    </Link>

                  </div>

                )}

                {/* VIEW SERVICE BUTTON */}

                <button
                  type="button"
                  className="fm-primary-btn"
                  aria-expanded={
                    selectedId === service.Service_ID
                  }
                  onClick={() =>
                    setSelectedId(
                      selectedId === service.Service_ID
                        ? null
                        : service.Service_ID
                    )
                  }
                >

                  {selectedId === service.Service_ID
                    ? 'Hide Details'
                    : 'View Service'}

                  <ArrowUpRight size={18} />

                </button>

              </article>

            ))}

          </section>

        )}

        {/* EMPTY RESULTS */}

        {!loading && !error && !filtered.length && (

          <p className="fm-empty">
            No matching AI services found.
          </p>

        )}

        <p className="dashboard-demo-notice">

          Browse AI services from our marketplace.
          Online purchases are not available yet.

        </p>

      </main>
    </>
  );
}

export default Marketplace;
