import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { Upload, ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';
import AuthLayout, { FloatField, AuthSubmit } from '../components/AuthLayout';
import { GoogleAuthButton } from '../components/Brand';
import { post } from '../api/client';
import { setUser, pushToast } from '../store/slices';

const loginValidation = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().min(6, 'At least 6 characters').required('Password is required'),
});

const registerValidation = Yup.object({
  name: Yup.string().min(2, 'Enter your full name').required('Name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string()
    .min(8, 'Use at least 8 characters')
    .matches(/[A-Za-z]/, 'Include a letter')
    .matches(/\d/, 'Include a number')
    .required('Password is required'),
});

function ObsidianAuthForm({ initialView = 'signin', role = 'student', showSignupTab = true }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isSignup = initialView === 'signup';
  const dest = role === 'admin' ? '/admin/dashboard' : role === 'instructor' ? '/instructor/dashboard' : '/dashboard';
  const roleLabel = role === 'admin' ? 'Admin' : role === 'instructor' ? 'Instructor' : 'Student';

  return (
    <AuthLayout
      role={roleLabel}
      title={isSignup ? 'Create account' : 'Welcome back'}
      subtitle={isSignup ? 'Start your engineering workspace.' : `Sign in to your ${roleLabel.toLowerCase()} workspace.`}
      footer={
        showSignupTab ? (
          isSignup ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New here? <Link to="/register">Create an account</Link></>
        ) : undefined
      }
    >
      <Formik
        initialValues={{ name: '', email: '', password: '' }}
        validationSchema={isSignup ? registerValidation : loginValidation}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          setStatus(null);
          try {
            const res = isSignup
              ? await post('/api/auth/register', { ...values, role: 'student' })
              : await post('/api/auth/login', { email: values.email, password: values.password, expectedRole: role });
            dispatch(setUser(res.user));
            dispatch(pushToast({ type: 'success', message: `Welcome, ${res.user.name}` }));
            navigate(dest);
          } catch (err) {
            setStatus(err.message);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, status }) => (
          <Form noValidate>
            {status && <div className="mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs">{status}</div>}
            {isSignup && <FloatField name="name" label="Full Name" type="text" autoComplete="name" />}
            <FloatField name="email" label="Email" type="email" autoComplete="email" />
            <FloatField name="password" label="Password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} />
            <AuthSubmit loading={isSubmitting}>{isSignup ? 'Create account' : 'Sign in'}</AuthSubmit>
          </Form>
        )}
      </Formik>
      {role === 'student' && <GoogleAuthButton onSuccess={() => navigate('/dashboard')} />}
    </AuthLayout>
  );
}

export function StudentLogin() {
  return <ObsidianAuthForm initialView="signin" role="student" showSignupTab />;
}
export function StudentRegister() {
  return <ObsidianAuthForm initialView="signup" role="student" showSignupTab />;
}
export function InstructorLogin() {
  return <ObsidianAuthForm initialView="signin" role="instructor" showSignupTab={false} />;
}
export function AdminLogin() {
  return <ObsidianAuthForm initialView="signin" role="admin" showSignupTab={false} />;
}

export function InstructorRegister() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [avatarFile, setAvatarFile] = useState(null);
  const [certFile, setCertFile] = useState(null);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-3xl border border-line spatial-glass p-6 sm:p-8 space-y-5 shadow-lift">
          <div>
            <h1 className="font-display font-bold text-2xl">Apply to Teach on LearnSphere</h1>
            <p className="text-xs text-muted mt-1">Upload your profile photo and qualification certificate for admin review.</p>
          </div>
          <Formik
            initialValues={{ name: '', email: '', password: '', specialty: 'Full-Stack Engineering', experienceYears: 3, headline: '', bio: '' }}
            validationSchema={registerValidation.shape({
              specialty: Yup.string().required('Specialty is required'),
              experienceYears: Yup.number().min(0).max(50).required(),
            })}
            onSubmit={async (values, { setSubmitting, setStatus }) => {
              setStatus(null);
              try {
                const fd = new FormData();
                Object.entries(values).forEach(([k, v]) => fd.append(k, String(v)));
                if (avatarFile) fd.append('avatar', avatarFile);
                if (certFile) fd.append('certificate', certFile);
                const res = await post('/api/auth/instructors/register', fd);
                dispatch(setUser(res.user));
                dispatch(pushToast({ type: 'success', message: 'Application submitted! Pending admin approval.' }));
                navigate('/instructor/dashboard');
              } catch (err) {
                setStatus(err.message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting, status }) => (
              <Form className="space-y-4">
                {status && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs">{status}</div>}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                    <Field name="name" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                    <ErrorMessage name="name" component="p" className="text-xs text-red-500 mt-1" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <Field name="email" type="email" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                    <ErrorMessage name="email" component="p" className="text-xs text-red-500 mt-1" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Primary Specialty</label>
                    <Field name="specialty" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Years Exp.</label>
                    <Field name="experienceYears" type="number" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Headline & Bio</label>
                  <Field name="headline" placeholder="e.g. Senior Java & Cloud Architect" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm mb-2" />
                  <Field as="textarea" name="bio" rows={2} placeholder="Brief teaching background..." className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password</label>
                  <Field name="password" type="password" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg/70 text-sm" />
                  <ErrorMessage name="password" component="p" className="text-xs text-red-500 mt-1" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dashed border-line bg-sunken/40 cursor-pointer hover:border-teal">
                    <Upload className="w-5 h-5 text-teal shrink-0" />
                    <span className="text-xs font-semibold truncate">{avatarFile ? avatarFile.name : 'Profile Photo'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
                  </label>
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dashed border-line bg-sunken/40 cursor-pointer hover:border-teal">
                    <Upload className="w-5 h-5 text-accent shrink-0" />
                    <span className="text-xs font-semibold truncate">{certFile ? certFile.name : 'Qualification Certificate'}</span>
                    <input type="file" accept=".pdf,image/*" className="hidden" onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 rounded-xl bg-teal text-white font-semibold text-sm">
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </Layout>
  );
}
