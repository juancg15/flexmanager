
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This script configures database security for FlexManager.
 * It automatically creates profiles when users register.
 * It checks whether authenticated users have administrator access.
 * Row Level Security policies control access to gym records.
 * The output is a database with role-based access permissions.
 */

-- Automatically create a profile for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            NEW.email,
            'New User'
        ),
        'user'
    );

    RETURN NEW;
END;
$$;

-- Run the function whenever a user registers
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- Check whether the current user is an administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
        AND role = 'admin'
    );
$$;


-- Get the current user's gym member ID
CREATE OR REPLACE FUNCTION public.current_member_id()
RETURNS BIGINT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT id
    FROM public.members
    WHERE user_id = auth.uid();
$$;

-- Restrict helper functions to authenticated users
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_member_id() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_member_id() TO authenticated;


-- PROFILE POLICIES

CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.is_admin());


-- ADMINISTRATOR POLICIES
-- Administrators can manage gym records.

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'members',
        'membership_plans',
        'memberships',
        'attendance',
        'trainers',
        'fitness_classes',
        'class_registrations',
        'fitness_goals',
        'workout_history',
        'announcements'
    ]
    LOOP
        EXECUTE format(
            'CREATE POLICY "Admins manage records"
             ON public.%I
             FOR ALL
             TO authenticated
             USING (public.is_admin())
             WITH CHECK (public.is_admin())',
            table_name
        );
    END LOOP;
END;
$$;


-- MEMBER POLICIES

CREATE POLICY "Members view own information"
ON public.members
FOR SELECT
TO authenticated
USING (user_id = auth.uid());


-- MEMBERSHIP PLAN POLICIES

CREATE POLICY "Users view membership plans"
ON public.membership_plans
FOR SELECT
TO authenticated
USING (true);


-- MEMBERSHIP POLICIES

CREATE POLICY "Users view own memberships"
ON public.memberships
FOR SELECT
TO authenticated
USING (member_id = public.current_member_id());


-- ATTENDANCE POLICIES

CREATE POLICY "Users view own attendance"
ON public.attendance
FOR SELECT
TO authenticated
USING (member_id = public.current_member_id());


-- TRAINER POLICIES

CREATE POLICY "Users view trainers"
ON public.trainers
FOR SELECT
TO authenticated
USING (true);


-- FITNESS CLASS POLICIES

CREATE POLICY "Users view fitness classes"
ON public.fitness_classes
FOR SELECT
TO authenticated
USING (true);


-- CLASS REGISTRATION POLICIES

CREATE POLICY "Users view own registrations"
ON public.class_registrations
FOR SELECT
TO authenticated
USING (member_id = public.current_member_id());

CREATE POLICY "Users register for classes"
ON public.class_registrations
FOR INSERT
TO authenticated
WITH CHECK (member_id = public.current_member_id());

CREATE POLICY "Users cancel own registrations"
ON public.class_registrations
FOR DELETE
TO authenticated
USING (member_id = public.current_member_id());


-- FITNESS GOAL POLICIES

CREATE POLICY "Users manage own fitness goals"
ON public.fitness_goals
FOR ALL
TO authenticated
USING (member_id = public.current_member_id())
WITH CHECK (member_id = public.current_member_id());


-- WORKOUT HISTORY POLICIES

CREATE POLICY "Users manage own workout history"
ON public.workout_history
FOR ALL
TO authenticated
USING (member_id = public.current_member_id())
WITH CHECK (member_id = public.current_member_id());


-- ANNOUNCEMENT POLICIES

CREATE POLICY "Users view announcements"
ON public.announcements
FOR SELECT
TO authenticated
USING (true);

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.members,
    public.membership_plans,
    public.memberships,
    public.attendance,
    public.trainers,
    public.fitness_classes,
    public.class_registrations,
    public.fitness_goals,
    public.workout_history,
    public.announcements
TO authenticated;