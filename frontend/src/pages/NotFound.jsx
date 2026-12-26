import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="empty">Page not found. <Link to="/">Back to Command Center</Link></div>;
}
