import { SignIn, SignedIn, SignedOut } from '@clerk/nextjs'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function Home() {
  return (
    <>
      <SignedIn>
        {redirect('/dashboard')}
      </SignedIn>
      <SignedOut>
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted">
          <div className="mx-auto max-w-md space-y-6 text-center">
            <h1 className="text-4xl font-bold tracking-tight">
              Weav Workflow Builder
            </h1>
            <p className="text-lg text-muted-foreground">
              Build powerful AI workflows with visual node-based interface
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/sign-in">
                <Button size="lg">Sign In</Button>
              </Link>
              <Link href="/sign-up">
                <Button size="lg" variant="outline">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </SignedOut>
    </>
  )
}