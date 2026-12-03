import Image from "next/image";
import Link from "next/link";
import { ARTICLES_DIRECTORY_DATA } from "@/data/articlesDirectoryData";
import { doctorsData } from "@/data/doctors";
import { FLAGSHIP_TOP_DOCTORS, SPECIALTY_DOCTORS_MAP } from "@/data/procedureDetailGenerator";
import { doctorNameSlug } from "@/features/search/doctorProfileUrl";
import styles from "./ReviewerProfile.module.css";

// Some clinical contributors have an editorial record before they have a booking profile.
export function getReviewerProfile(slug: string, articleSlug?: string | null) {
  const matches = (name: string) => doctorNameSlug(name) === slug;
  const consultant = [...FLAGSHIP_TOP_DOCTORS, ...Object.values(SPECIALTY_DOCTORS_MAP).flat()]
    .find(person => matches(person.name));
  const doctor = doctorsData.find(person => matches(person.name));
  const articles = ARTICLES_DIRECTORY_DATA.filter(article => article.author.startsWith("Dr.") && matches(article.author));
  const byline = articles.find(article => article.slug === articleSlug);
  if (byline) {
    return {
      name: byline.author, role: byline.authorRole, hospital: undefined, bio: undefined, portrait: undefined,
      articles: articles.filter(article => article.authorRole === byline.authorRole),
    };
  }
  const name = consultant?.name ?? doctor?.name ?? articles[0]?.author;
  if (!name) return null;
  return {
    name, role: consultant?.designation ?? doctor?.speciality ?? articles[0]?.authorRole,
    hospital: consultant?.hospital ?? doctor?.hospital, bio: consultant?.bio,
    portrait: consultant?.image ?? doctor?.photo,
    articles: consultant || doctor ? [] : articles,
  };
}

export default function ReviewerProfile({ reviewer }: { reviewer: NonNullable<ReturnType<typeof getReviewerProfile>> }) {
  return (
    <main className={styles.profile} data-nav-theme="light">
      <header className={styles.identity}>
        {reviewer.portrait && <Image src={reviewer.portrait} alt="" width={96} height={96} sizes="96px" />}
        <div>
          <h1>{reviewer.name}</h1>
          <p>{reviewer.role}</p>
          {reviewer.hospital && <p>{reviewer.hospital}</p>}
        </div>
      </header>
      {reviewer.bio && <p>{reviewer.bio}</p>}
      {reviewer.articles.length > 0 && (
        <section>
          <h2>Articles by {reviewer.name}</h2>
          <ul>{reviewer.articles.map(article => (
            <li key={article.slug}><Link href={`/articles/${article.slug}`}>{article.title}</Link></li>
          ))}</ul>
        </section>
      )}
    </main>
  );
}
