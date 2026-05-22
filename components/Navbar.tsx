import Link from "next/link";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/salaries", label: "Salaries" },
  { href: "/compare", label: "Compare" },
];

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-lg font-bold text-indigo-600 sm:text-xl"
        >
          CompIntel India
        </Link>
        <div className="flex items-center gap-4 sm:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600 sm:text-base"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
