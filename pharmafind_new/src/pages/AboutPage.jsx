import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <article className="text-page">
      <h1>About PharmaFind</h1>
      <p>
        PharmaFind is a demo catalog that helps people compare medicines sold in Almaty pharmacies: price,
        stock, prescription status and manufacturer.
      </p>
      <h2 className="panel__title">What is inside</h2>
      <ul>
        <li>React Router: nested layout, dynamic routes, 404 page</li>
        <li>Lazy-loaded pages with React.lazy and Suspense</li>
        <li>Catalog filters and page synced with the URL</li>
        <li>Dashboard with statistics calculated from API data</li>
        <li>Simulated REST API with Promises, delay and localStorage</li>
      </ul>
      <p className="muted">
        The data is for demonstration only and is not medical advice. <Link to="/items">Go to the catalog</Link>
      </p>
    </article>
  )
}
