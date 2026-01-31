import { supabase } from './supabase';

/**
 * Developer utility: Ensures the admin test user exists
 * This should only be used in development environments
 */
export async function ensureAdminUser(): Promise<{ success: boolean; message: string }> {
  const adminEmail = 'admin@example.com';
  const adminPassword = 'password';

  try {
    // First, try to sign in to check if user exists
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });

    // If sign in succeeds, user exists - sign out and return success
    if (!signInError && signInData.user) {
      await supabase.auth.signOut();
      return { success: true, message: 'Admin user already exists' };
    }

    // If sign in fails, try to create the user
    // Check for common "user not found" or "invalid credentials" errors
    const errorMessage = signInError?.message?.toLowerCase() || '';
    const isUserNotFound = 
      errorMessage.includes('invalid login credentials') ||
      errorMessage.includes('user not found') ||
      errorMessage.includes('email not confirmed') ||
      signInError?.status === 400;

    if (isUserNotFound) {
      // User doesn't exist, create it
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: adminEmail,
        password: adminPassword,
        options: {
          // Skip email confirmation in dev (if your Supabase project allows)
          emailRedirectTo: undefined,
        },
      });

      if (signUpError) {
        // If signup fails, it might be because user already exists but with different state
        // Try one more sign in attempt
        const { error: retryError } = await supabase.auth.signInWithPassword({
          email: adminEmail,
          password: adminPassword,
        });

        if (retryError) {
          return { 
            success: false, 
            message: `Failed to create/admin user: ${signUpError.message}` 
          };
        }

        await supabase.auth.signOut();
        return { success: true, message: 'Admin user accessible' };
      }

      // If signup succeeds, we might be auto-signed in
      // Sign out to leave auth state clean
      if (signUpData.user) {
        await supabase.auth.signOut();
      }

      return { 
        success: true, 
        message: 'Admin user created successfully' 
      };
    }

    // Unexpected error
    return { 
      success: false, 
      message: `Unexpected error: ${signInError?.message || 'Unknown error'}` 
    };
  } catch (error: any) {
    return { 
      success: false, 
      message: `Error: ${error.message || 'Unknown error'}` 
    };
  }
}
