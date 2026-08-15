import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-4xl font-extrabold text-slate-900">404</h1>
      <p className="mt-2 text-slate-600">This page went off the parking lot.</p>
      <Link to="/" className="btn-primary mt-6">
        Go Home
      </Link>
    </div>
  );
}