import {
  ArrowLeftRight, Blocks, BookOpen, Braces, Briefcase, CalendarDays, Cloud, Code2, Database, FileCode2,
  Gauge, Layers, LayoutTemplate, type LucideIcon, Mic, NotebookPen, Network, Server, Settings, Users, Atom,
} from "lucide-react";

export const NAV: { group: string; links: { href: string; label: string; icon: LucideIcon }[] }[] = [
  { group: "Prepare", links: [
    { href: "/", label: "Command Centre", icon: Gauge },
    { href: "/planner", label: "Planner", icon: CalendarDays },
    { href: "/syllabus", label: "Syllabus", icon: BookOpen },
    { href: "/dsa", label: "DSA Arena", icon: Code2 },
  ] },
  { group: "Core", links: [
    { href: "/syllabus/javascript", label: "JavaScript", icon: Braces },
    { href: "/syllabus/typescript", label: "TypeScript", icon: FileCode2 },
    { href: "/syllabus/react", label: "React", icon: Atom },
    { href: "/syllabus/nextjs", label: "Next.js", icon: Layers },
    { href: "/syllabus/html-css", label: "HTML and CSS", icon: LayoutTemplate },
  ] },
  { group: "Backend and design", links: [
    { href: "/syllabus/node", label: "Node and Express", icon: Server },
    { href: "/syllabus/data", label: "PostgreSQL and Redis", icon: Database },
    { href: "/system-design/hld", label: "System Design HLD", icon: Network },
    { href: "/system-design/lld", label: "System Design LLD", icon: Blocks },
    { href: "/syllabus/aws", label: "AWS and DevOps", icon: Cloud },
    { href: "/leadership", label: "Leadership", icon: Users },
  ] },
  { group: "Career", links: [
    { href: "/mocks", label: "Mock Interviews", icon: Mic },
    { href: "/applications", label: "Applications", icon: Briefcase },
    { href: "/offers", label: "Offer Comparison", icon: ArrowLeftRight },
    { href: "/notes", label: "Notes and Revision", icon: NotebookPen },
    { href: "/settings", label: "Settings and Backup", icon: Settings },
  ] },
];
