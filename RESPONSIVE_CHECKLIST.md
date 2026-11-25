# Responsive checklist

Counts are findings across all 10 screen sizes. "Issues found" is before the work; "Fixed" is after.

| Route | File | Role | Status | Issues found | Fixed |
|---|---|---|---|---|---|
| `/` | `src/app/[lang]/(public)/page.tsx` | public | todo | 6 sideways scroll, 11 cut-off text, 91 small tap targets |  |
| `/jobs` | `src/app/[lang]/(public)/jobs/page.tsx` | public | todo | 23 sideways scroll, 10 cut-off text, 115 small tap targets |  |
| `/jobs?q=manager` | `src/app/[lang]/(public)/jobs/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 123 small tap targets |  |
| `/jobs?q=zzzznothing` | `src/app/[lang]/(public)/jobs/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 123 small tap targets |  |
| `/jobs/{slug}` | `src/app/[lang]/(public)/jobs/[slug]/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 95 small tap targets |  |
| `/jobs/no-such-job-here` | `src/app/[lang]/(public)/jobs/[slug]/not-found.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 91 small tap targets |  |
| `/about` | `src/app/[lang]/(public)/about/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/contact` | `src/app/[lang]/(public)/contact/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 103 small tap targets |  |
| `/faq` | `src/app/[lang]/(public)/faq/page.tsx` | public | todo | 7 sideways scroll, 10 cut-off text, 99 small tap targets |  |
| `/pricing` | `src/app/[lang]/(public)/pricing/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 99 small tap targets |  |
| `/privacy` | `src/app/[lang]/(public)/privacy/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/terms` | `src/app/[lang]/(public)/terms/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/unique-points` | `src/app/[lang]/(public)/unique-points/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/no-internet` | `src/app/[lang]/(public)/no-internet/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 91 small tap targets |  |
| `/track/click/1` | `src/app/[lang]/(public)/track/click/[id]/page.tsx` | public | todo | 6 sideways scroll, 11 cut-off text, 91 small tap targets |  |
| `/services` | `src/app/[lang]/(public)/services/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/communication` | `src/app/[lang]/(public)/services/communication/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/hr-consulting` | `src/app/[lang]/(public)/services/hr-consulting/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/outsourcing` | `src/app/[lang]/(public)/services/outsourcing/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/recruitment-tools` | `src/app/[lang]/(public)/services/recruitment-tools/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/vacancy-announcement` | `src/app/[lang]/(public)/services/vacancy-announcement/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/services/video-resume` | `src/app/[lang]/(public)/services/video-resume/page.tsx` | public | todo | 4 sideways scroll, 10 cut-off text, 87 small tap targets |  |
| `/login` | `src/app/[lang]/(auth)/login/page.tsx` | public | todo | 4 sideways scroll, 31 small tap targets |  |
| `/jobseeker-login` | `src/app/[lang]/(auth)/jobseeker-login/page.tsx` | public | todo | 4 sideways scroll, 31 small tap targets |  |
| `/employer-register` | `src/app/[lang]/(auth)/employer-register/page.tsx` | public | todo | 4 sideways scroll, 27 small tap targets |  |
| `/jobseeker-register` | `src/app/[lang]/(auth)/jobseeker-register/page.tsx` | public | todo | 4 sideways scroll, 27 small tap targets |  |
| `/forgot-password` | `src/app/[lang]/(auth)/forgot-password/page.tsx` | public | todo | 4 sideways scroll, 15 small tap targets |  |
| `/reset-password-otp` | `src/app/[lang]/(auth)/reset-password-otp/page.tsx` | public | todo | 4 sideways scroll, 19 small tap targets |  |
| `/this-page-does-not-exist` | `src/app/[lang]/not-found.tsx` | public | todo | 4 sideways scroll, 87 small tap targets |  |
| `/jobseeker/overview` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/overview/page.tsx` | seeker | todo | 28 sideways scroll, 11 cut-off text, 21 small tap targets |  |
| `/jobseeker/jobs` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/jobs/page.tsx` | seeker | todo | 36 sideways scroll, 12 cut-off text, 16 small tap targets |  |
| `/jobseeker/jobs/test-job-1` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/jobs/[slug]/page.tsx` | seeker | todo | 6 sideways scroll, 21 cut-off text, 16 small tap targets |  |
| `/jobseeker/matches` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/matches/page.tsx` | seeker | todo | 36 sideways scroll, 10 cut-off text, 16 small tap targets |  |
| `/jobseeker/applications` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/applications/page.tsx` | seeker | todo | 10 cut-off text, 32 small tap targets |  |
| `/jobseeker/saved-jobs` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/saved-jobs/page.tsx` | seeker | todo | 36 sideways scroll, 10 cut-off text, 16 small tap targets |  |
| `/jobseeker/chat` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/chat/page.tsx` | seeker | todo | 6 sideways scroll, 16 cut-off text, 8 small tap targets |  |
| `/jobseeker/chat?room=1` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/chat/page.tsx` | seeker | todo | 10 cut-off text, 12 small tap targets |  |
| `/jobseeker/notifications` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/notifications/page.tsx` | seeker | todo | 105 sideways scroll, 10 cut-off text, 8 small tap targets |  |
| `/jobseeker/profile` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/profile/page.tsx` | seeker | todo | 51 sideways scroll, 17 cut-off text, 56 small tap targets |  |
| `/jobseeker/profile/edit` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/profile/edit/page.tsx` | seeker | todo | 10 cut-off text, 12 small tap targets |  |
| `/jobseeker/refer-and-earn` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/refer-and-earn/page.tsx` | seeker | todo | 10 cut-off text, 8 small tap targets |  |
| `/jobseeker/settings` | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/settings/page.tsx` | seeker | todo | 17 cut-off text, 19 small tap targets |  |
| `/jobseeker-register/profile` | `src/app/[lang]/(auth)/jobseeker-register/profile/page.tsx` | seeker | todo | 122 sideways scroll, 15 small tap targets |  |
| `/set-password` | `src/app/[lang]/(dashboard)/set-password/page.tsx` | seeker | todo | 12 sideways scroll, 15 small tap targets |  |
| `/employer/overview` | `src/app/[lang]/(dashboard)/(employer)/employer/overview/page.tsx` | employer | todo | 2 sideways scroll, 21 cut-off text, 16 small tap targets |  |
| `/employer/jobs` | `src/app/[lang]/(dashboard)/(employer)/employer/jobs/page.tsx` | employer | todo | 2 sideways scroll, 10 cut-off text, 36 small tap targets |  |
| `/employer/jobs/new` | `src/app/[lang]/(dashboard)/(employer)/employer/jobs/new/page.tsx` | employer | todo | 10 cut-off text, 44 small tap targets |  |
| `/employer/job/test-job-1` | `src/app/[lang]/(dashboard)/(employer)/employer/job/[slug]/page.tsx` | employer | todo | 10 cut-off text, 8 small tap targets |  |
| `/employer/job/test-job-1/edit` | `src/app/[lang]/(dashboard)/(employer)/employer/job/[slug]/edit/page.tsx` | employer | todo | 10 cut-off text, 64 small tap targets |  |
| `/employer/job/test-job-1/candidates` | `src/app/[lang]/(dashboard)/(employer)/employer/job/[slug]/candidates/page.tsx` | employer | todo | 10 cut-off text, 33 small tap targets |  |
| `/employer/candidates` | `src/app/[lang]/(dashboard)/(employer)/employer/candidates/page.tsx` | employer | todo | 10 cut-off text, 34 small tap targets |  |
| `/employer/saved` | `src/app/[lang]/(dashboard)/(employer)/employer/saved/page.tsx` | employer | todo | 10 cut-off text, 8 small tap targets |  |
| `/employer/hires` | `src/app/[lang]/(dashboard)/(employer)/employer/hires/page.tsx` | employer | todo | 10 cut-off text, 8 small tap targets |  |
| `/employer/rejections` | `src/app/[lang]/(dashboard)/(employer)/employer/rejections/page.tsx` | employer | todo | 10 cut-off text, 10 small tap targets |  |
| `/employer/chat` | `src/app/[lang]/(dashboard)/(employer)/employer/chat/page.tsx` | employer | todo | 6 sideways scroll, 16 cut-off text, 8 small tap targets |  |
| `/employer/chat?room=1` | `src/app/[lang]/(dashboard)/(employer)/employer/chat/page.tsx` | employer | todo | 10 cut-off text, 12 small tap targets |  |
| `/employer/notifications` | `src/app/[lang]/(dashboard)/(employer)/employer/notifications/page.tsx` | employer | todo | 105 sideways scroll, 10 cut-off text, 8 small tap targets |  |
| `/employer/packages` | `src/app/[lang]/(dashboard)/(employer)/employer/packages/page.tsx` | employer | todo | 10 cut-off text, 20 small tap targets |  |
| `/employer/payment` | `src/app/[lang]/(dashboard)/(employer)/employer/payment/page.tsx` | employer | todo | 10 cut-off text, 8 small tap targets |  |
| `/employer/payment?plan={plan}&tier={tier}` | `src/app/[lang]/(dashboard)/(employer)/employer/payment/page.tsx` | employer | todo | 10 cut-off text, 12 small tap targets |  |
| `/employer/profile` | `src/app/[lang]/(dashboard)/(employer)/employer/profile/page.tsx` | employer | todo | 62 sideways scroll, 31 cut-off text, 24 small tap targets |  |
| `/employer/profile/edit` | `src/app/[lang]/(dashboard)/(employer)/employer/profile/edit/page.tsx` | employer | todo | 10 cut-off text, 12 small tap targets |  |
| `/employer/referrals` | `src/app/[lang]/(dashboard)/(employer)/employer/referrals/page.tsx` | employer | todo | 10 cut-off text, 8 small tap targets |  |
| `/employer/support` | `src/app/[lang]/(dashboard)/(employer)/employer/support/page.tsx` | employer | todo | 10 cut-off text, 24 small tap targets |  |
| `/settings/billing` | `src/app/[lang]/(dashboard)/(employer)/settings/billing/page.tsx` | employer | todo | 10 cut-off text, 20 small tap targets |  |
| `/settings/company` | `src/app/[lang]/(dashboard)/(employer)/settings/company/page.tsx` | employer | todo | 10 cut-off text, 12 small tap targets |  |
| `/settings/notifications` | `src/app/[lang]/(dashboard)/(employer)/settings/notifications/page.tsx` | employer | todo | 10 cut-off text, 31 small tap targets |  |
| `/settings/profile` | `src/app/[lang]/(dashboard)/(employer)/settings/profile/page.tsx` | employer | todo | 10 cut-off text, 16 small tap targets |  |
| `/settings/security` | `src/app/[lang]/(dashboard)/(employer)/settings/security/page.tsx` | employer | todo | 10 cut-off text, 20 small tap targets |  |
| `/employer-register/profile` | `src/app/[lang]/(auth)/employer-register/profile/page.tsx` | employer | todo | 12 sideways scroll, 15 small tap targets |  |

Other routes

| Route | File | Role | Status | Notes |
|---|---|---|---|---|
| any unknown address | `src/app/[lang]/[...rest]/page.tsx` | public | todo | Shows the not-found page, checked above. |
| job seeker error page | `src/app/[lang]/(dashboard)/(jobseeker)/jobseeker/error.tsx` | seeker | todo | Uses the shared empty state inside the dashboard. |
| `/settings/company`, `/settings/profile` | redirects | employer | todo | Send people to the company profile. |

Admin: this app has no admin pages. Loading states use the same grids as the pages they stand in for.

Shared components

| Component | File | Status |
|---|---|---|
| Page width | `src/components/layout/container.tsx` | todo |
| Site header and menu | `src/components/layout/site-header.tsx, mobile-nav.tsx, nav-links.tsx, account-links.tsx` | todo |
| Footer | `src/components/layout/site-footer.tsx` | todo |
| Dashboard frame | `src/components/dashboard/*.tsx` | todo |
| Marketing sections | `src/components/marketing/sections.tsx` | todo |
| UI primitives | `src/components/ui/{button,dialog,sheet,tabs,switch,sonner,stepper}.tsx` | todo |
| Job cards, filters, search | `src/features/jobs/components/*.tsx` | todo |
| Forms and editor | `src/features/{auth,profile,employer,rich-text}/**` | todo |
| Chat | `src/features/chat/components/chat-app.tsx` | todo |
