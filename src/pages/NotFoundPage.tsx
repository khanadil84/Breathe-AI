import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/common/Button';

/** Friendly fallback for unknown routes. */
export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="grid place-items-center py-20 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-mint-100 text-forest-600">
        <Compass className="size-8" aria-hidden="true" />
      </span>
      <p className="eyebrow mt-6">404 · Off the map</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-charcoal-900">
        That route does not exist
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal-500">
        The page you requested is not part of the ten BREATHE AI modules. Head back to the Command
        Center to pick a module from the sidebar.
      </p>
      <Link to="/" className="mt-6">
        <Button>Return to Command Center</Button>
      </Link>
    </div>
  );
}
