import * as Icons from "lucide-react";

export function SubjectIcon({ name, className = "w-4 h-4" }) {
  const IconComponent = Icons[name] || Icons.BookOpen;
  return <IconComponent className={className} />;
}
