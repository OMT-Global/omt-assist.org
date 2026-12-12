import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import type { ProfilePayload, ResumePayload } from "@/lib/types";
import type { ProjectsPayload } from "@/lib/types";

function isoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value);
}

describe("machine-readable payloads", () => {
  const root = process.cwd();

  it("exports profile payload contract", () => {
    const profile: ProfilePayload = JSON.parse(readFileSync(join(root, "public", "profile.json"), "utf8"));
    const agent = JSON.parse(readFileSync(join(root, "public", "agent-profile.json"), "utf8"));
    expect(agent).toEqual(profile);
    expect(profile.name).toBe("OMT Assist");
    expect(profile.title).toBe("Private family assistant");
    expect(profile.contactVisibility).toBe("private");
    expect(profile).not.toHaveProperty("email");
    expect(profile.schemaVersion).toBe(1);
    expect(profile.access.publicActions).toEqual([]);
    expect(isoDate(profile.updatedAt)).toBe(true);
    expect(Array.isArray(profile.socials)).toBe(true);
    expect(profile.socials.length).toBeGreaterThan(0);
    expect(profile.socials.find((social) => social.label === "GitHub")?.url).toBe(
      "https://github.com/OMT-Global/omt-assist.org"
    );
  });

  it("exports projects payload contract", () => {
    const projectsPayload: ProjectsPayload = JSON.parse(
      readFileSync(join(root, "public", "projects.json"), "utf8")
    );
    expect(Array.isArray(projectsPayload.projects)).toBe(true);
    expect(projectsPayload.projects.length).toBeGreaterThan(0);
    expect(isoDate(projectsPayload.generatedAt)).toBe(true);
    expect(typeof projectsPayload.projects[0].id).toBe("string");
  });

  it("exports resume payload contract", () => {
    const resumePayload: ResumePayload = JSON.parse(readFileSync(join(root, "public", "resume.json"), "utf8"));
    expect(Array.isArray(resumePayload.experience)).toBe(true);
    expect(Array.isArray(resumePayload.education)).toBe(true);
    expect(Array.isArray(resumePayload.skills.technical)).toBe(true);
    expect(Array.isArray(resumePayload.patents)).toBe(true);
    expect(resumePayload.experience).toEqual([]);
    expect(isoDate(resumePayload.updatedAt)).toBe(true);
    expect(resumePayload.links.find((link) => link.label === "GitHub")?.url).toBe(
      "https://github.com/OMT-Global/omt-assist.org"
    );
  });

  it("exposes robots, sitemap, and security metadata", () => {
    const robots = readFileSync(join(root, "public", "robots.txt"), "utf8");
    const sitemap = readFileSync(join(root, "public", "sitemap.xml"), "utf8");
    const security = readFileSync(join(root, "public", ".well-known/security.txt"), "utf8");
    expect(robots).toContain("Sitemap: https://omt-assist.org/sitemap.xml");
    const xml = new DOMParser().parseFromString(sitemap, "application/xml");
    expect(xml.documentElement.getAttribute("xmlns")).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
    expect(Array.from(xml.querySelectorAll("loc"), item => item.textContent)).toEqual(["https://omt-assist.org/"]);
    expect(security).toContain("Contact: https://github.com/OMT-Global/omt-assist.org/security/advisories/new");
    expect(security).toContain("Canonical: https://omt-assist.org/.well-known/security.txt");
  });
});
