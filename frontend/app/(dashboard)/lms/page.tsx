"use client";

import { useState, useEffect } from "react";
import { Users, BookOpen, GraduationCap, Tv } from "lucide-react";
import AppManagementPage from "@/components/layout/AppManagementPage";
import { StatusBadge } from "@/components/ui/Badge";
import { lmsApi } from "@/lib/api";
import { StatCardData, User, Course, Enrollment } from "@/types";
import { formatDate, formatNumber } from "@/lib/utils";

const MOCK_STATS = {
  users: 9,
  courses: 6,
  enrollments: 14,
  liveClasses: 0,
};

export default function LmsPage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    lmsApi.getStats()
      .then((data) => setStats({ ...MOCK_STATS, ...data }))
      .catch(() => setStats(MOCK_STATS))
      .finally(() => setStatsLoading(false));
  }, []);

  const statCards: StatCardData[] = [
    {
      label: "Students",
      value: formatNumber(stats.users),
      icon: Users,
      color: "#7c3aed",
      change: 22,
    },
    {
      label: "Courses",
      value: formatNumber(stats.courses),
      icon: BookOpen,
      color: "#3b82f6",
      change: 4,
    },
    {
      label: "Enrollments",
      value: formatNumber(stats.enrollments),
      icon: GraduationCap,
      color: "#f59e0b",
      change: 20,
    },
    {
      label: "Live Classes",
      value: formatNumber(stats.liveClasses),
      icon: Tv,
      color: "#10b981",
      change: 0,
    },
  ];

  const tabs = [
    {
      id: "users",
      label: "Users",
      isUsersTab: true,
      toggleFn: lmsApi.toggleUser,
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await lmsApi.getUsers(params);
        } catch {
          return { data: generateMockUsers(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name", header: "Name" },
        { key: "email", header: "Email" },
        { key: "role", header: "Role" },
        {
          key: "status",
          header: "Status",
          render: (row: unknown) => <StatusBadge status={(row as User).status} />,
        },
        {
          key: "createdAt",
          header: "Joined",
          render: (row: unknown) => formatDate((row as User).createdAt),
        },
      ],
    },
    {
      id: "courses",
      label: "Courses",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await lmsApi.getCourses(params);
        } catch {
          return { data: generateMockCourses(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "title", header: "Title" },
        { key: "instructor", header: "Instructor" },
        {
          key: "enrollments",
          header: "Enrollments",
          render: (row: unknown) => formatNumber((row as Course).enrollments),
        },
        { key: "status", header: "Status" },
        {
          key: "createdAt",
          header: "Created",
          render: (row: unknown) => formatDate((row as Course).createdAt),
        },
      ],
    },
    {
      id: "enrollments",
      label: "Enrollments",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await lmsApi.getEnrollments(params);
        } catch {
          return { data: generateMockEnrollments(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "studentName", header: "Student" },
        { key: "courseName", header: "Course" },
        {
          key: "progress",
          header: "Progress",
          render: (row: unknown) => {
            const e = row as Enrollment;
            return (
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-border rounded-full max-w-24">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${e.progress}%` }}
                  />
                </div>
                <span className="text-xs text-text-muted">{e.progress}%</span>
              </div>
            );
          },
        },
        { key: "status", header: "Status" },
        {
          key: "createdAt",
          header: "Enrolled",
          render: (row: unknown) => formatDate((row as Enrollment).createdAt),
        },
      ],
    },
  ];

  return (
    <AppManagementPage
      appName="LMS Management"
      stats={statCards}
      tabs={tabs}
      statsLoading={statsLoading}
    />
  );
}

function generateMockUsers(count: number): User[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `Student ${i + 1}`,
    email: `student${i + 1}@lms.com`,
    role: i % 5 === 0 ? "Instructor" : "Student",
    status: i % 6 === 0 ? "inactive" : "active",
    createdAt: new Date(Date.now() - i * 86400000 * 7).toISOString(),
  }));
}

function generateMockCourses(count: number): Course[] {
  const courses = [
    "React Fundamentals", "Node.js Advanced", "Python for Data Science",
    "UI/UX Design", "Digital Marketing", "Financial Modeling",
    "Leadership Essentials", "Sales Mastery", "Cloud Architecture", "DevOps Basics",
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: `course-${i + 1}`,
    title: courses[i % courses.length],
    instructor: `Instructor ${(i % 4) + 1}`,
    enrollments: Math.floor(Math.random() * 500) + 10,
    status: i % 6 === 0 ? "draft" : "published",
    createdAt: new Date(Date.now() - i * 86400000 * 14).toISOString(),
  }));
}

function generateMockEnrollments(count: number): Enrollment[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `enroll-${i + 1}`,
    studentName: `Student ${i + 1}`,
    courseName: `Course ${(i % 5) + 1}`,
    progress: Math.floor(Math.random() * 100),
    status: ["in_progress", "completed", "paused"][i % 3],
    createdAt: new Date(Date.now() - i * 86400000 * 5).toISOString(),
  }));
}
