import type { Route } from "./+types/wikis.submit.route";
import { Form, Link, useNavigation } from "react-router";
import { data, redirect } from "react-router";
import { ArrowLeft, Upload, FileText, Image as ImageIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { sendWikiSubmissionEmail } from "~/lib/email.server";

export function meta() {
  return [
    { title: "Submit a Wiki | Juniper Wildlife" },
    {
      name: "description",
      content: "Share your wildlife rehabilitation expertise with the community",
    },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  // Extract form data
  const authorName = formData.get("authorName") as string;
  const authorEmail = formData.get("authorEmail") as string;
  const authorPhone = formData.get("authorPhone") as string | undefined;
  const professionalTitle = formData.get("professionalTitle") as string;
  const organization = formData.get("organization") as string;
  const yearsExperience = formData.get("yearsExperience") as string;
  const bio = formData.get("bio") as string;
  const wikiTitle = formData.get("wikiTitle") as string;
  const summary = formData.get("summary") as string;
  const document = formData.get("document") as File;
  const images = formData.getAll("images") as File[];

  try {
    await sendWikiSubmissionEmail({
      authorName,
      authorEmail,
      authorPhone,
      professionalTitle,
      organization,
      yearsExperience,
      bio,
      wikiTitle,
      summary,
      documentName: document?.name,
      imageCount: images.filter((img) => img.size > 0).length,
      documentFile: document,
      imageFiles: images,
    });
  } catch (error) {
    console.error("Failed to send wiki submission email:", error);
    // Continue anyway - we don't want to block the submission
  }

  return redirect("/wikis?submitted=true");
}

export default function SubmitWiki() {
  const navigation = useNavigation();
  const [documentFile, setDocumentFile] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<string[]>([]);

  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="max-w-4xl mx-auto py-12">
      {/* Header */}
      <div className="mb-12">
        <Link
          to="/wikis"
          className="inline-flex items-center gap-2 text-text-muted hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to wikis</span>
        </Link>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
          Submit a Wiki
        </h1>
        <p className="text-xl text-text-muted leading-relaxed">
          Share your wildlife rehabilitation expertise with professionals worldwide.
        </p>
      </div>

      {/* Guidelines */}
      <div className="bg-background-muted border border-border rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-3">Submission Guidelines</h2>
        <ul className="space-y-2 text-text-muted">
          <li className="flex gap-2">
            <span>•</span>
            <span>
              You must be a <strong>practicing wildlife rehabilitator</strong> or{" "}
              <strong>animal care professional</strong>
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              Your submission must include a <strong>title</strong>,{" "}
              <strong>short summary</strong>, and <strong>full article</strong> (as a
              PDF or DOC file)
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              We review all submissions for accuracy and quality before publishing
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              We'll notify you once your submission has been reviewed
            </span>
          </li>
        </ul>
      </div>

      {/* Form */}
      <Form method="post" encType="multipart/form-data" className="space-y-12">
        {/* Section 1: About You */}
        <section className="space-y-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-2xl font-bold">About You</h2>
            <p className="text-text-muted mt-1">
              Tell us about your professional background
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="authorName" className="block font-medium">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="authorName"
                name="authorName"
                required
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Dr. Jane Smith"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="authorEmail" className="block font-medium">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="authorEmail"
                name="authorEmail"
                required
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="jane@example.com"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="authorPhone" className="block font-medium">
                Phone (optional)
              </label>
              <input
                type="tel"
                id="authorPhone"
                name="authorPhone"
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="professionalTitle" className="block font-medium">
                Professional Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="professionalTitle"
                name="professionalTitle"
                required
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Licensed Wildlife Rehabilitator"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="organization" className="block font-medium">
                Organization/Affiliation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="organization"
                name="organization"
                required
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Wildlife Rescue Center"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="yearsExperience" className="block font-medium">
                Years of Experience <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="yearsExperience"
                name="yearsExperience"
                required
                min="0"
                max="99"
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="bio" className="block font-medium">
              Professional Bio <span className="text-red-500">*</span>
            </label>
            <textarea
              id="bio"
              name="bio"
              required
              rows={4}
              maxLength={500}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Brief description of your background and expertise (max 500 characters)"
            />
            <p className="text-sm text-text-muted">
              This will be displayed with your published wiki
            </p>
          </div>
        </section>

        {/* Section 2: Wiki Content */}
        <section className="space-y-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-2xl font-bold">Your Wiki</h2>
            <p className="text-text-muted mt-1">
              Provide the details and content of your care guide
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="wikiTitle" className="block font-medium">
              Wiki Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="wikiTitle"
              name="wikiTitle"
              required
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Eastern Gray Squirrel Emergency Care"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="summary" className="block font-medium">
              Short Summary <span className="text-red-500">*</span>
            </label>
            <textarea
              id="summary"
              name="summary"
              required
              rows={3}
              maxLength={300}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="A brief 2-3 sentence overview of what this guide covers (max 300 characters)"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="document" className="block font-medium">
              Article Document <span className="text-red-500">*</span>
            </label>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
              <input
                type="file"
                id="document"
                name="document"
                required
                accept=".pdf,.doc,.docx"
                onChange={(e) =>
                  setDocumentFile(e.target.files?.[0]?.name || null)
                }
                className="hidden"
              />
              <label
                htmlFor="document"
                className="cursor-pointer flex flex-col items-center gap-3"
              >
                <FileText className="w-12 h-12 text-text-muted" />
                <div>
                  <p className="font-medium">
                    {documentFile || "Upload your article"}
                  </p>
                  <p className="text-sm text-text-muted mt-1">
                    PDF, DOC, or DOCX (max 10MB)
                  </p>
                </div>
              </label>
            </div>
            <p className="text-sm text-text-muted">
              We'll convert your document to our wiki format while preserving your
              content
            </p>
          </div>
        </section>

        {/* Section 3: Images */}
        <section className="space-y-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-2xl font-bold">Images (Optional)</h2>
            <p className="text-text-muted mt-1">
              Add photos to enhance your guide
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="images" className="block font-medium">
              Upload Images
            </label>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
              <input
                type="file"
                id="images"
                name="images"
                multiple
                accept="image/*"
                onChange={(e) =>
                  setImageFiles(
                    Array.from(e.target.files || []).map((f) => f.name)
                  )
                }
                className="hidden"
              />
              <label
                htmlFor="images"
                className="cursor-pointer flex flex-col items-center gap-3"
              >
                <ImageIcon className="w-12 h-12 text-text-muted" />
                <div>
                  <p className="font-medium">
                    {imageFiles.length > 0
                      ? `${imageFiles.length} image(s) selected`
                      : "Upload images"}
                  </p>
                  <p className="text-sm text-text-muted mt-1">
                    JPG, PNG, or WebP (max 5MB each)
                  </p>
                </div>
              </label>
            </div>
            {imageFiles.length > 0 && (
              <div className="mt-3">
                <p className="text-sm text-text-muted mb-2">Selected files:</p>
                <ul className="text-sm space-y-1">
                  {imageFiles.map((name, i) => (
                    <li key={i} className="text-text-muted">
                      • {name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Submit Button */}
        <div className="flex flex-col gap-3 pt-6 border-t border-border">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Submit for Review
              </>
            )}
          </button>
          <p className="text-sm text-text-muted">
            By submitting, you agree to our content guidelines and terms
          </p>
        </div>
      </Form>
    </div>
  );
}
