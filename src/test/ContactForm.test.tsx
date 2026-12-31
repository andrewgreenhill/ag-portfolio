import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { forwardRef, useImperativeHandle } from 'react';
import ContactForm from '../components/ContactForm';
import { ThemeProvider } from '../theme/ThemeContext';

const ENDPOINT = 'https://form-service.example/f/test';

vi.mock('react-google-recaptcha', () => ({
  default: forwardRef(function FakeReCaptcha(
    { onChange }: { onChange: (value: string | null) => void },
    ref
  ) {
    useImperativeHandle(ref, () => ({ reset: () => {} }));
    return (
      <button type="button" onClick={() => onChange('captcha-token')}>
        Tick captcha
      </button>
    );
  }),
}));

const fetchMock = vi.fn();

const jsonReply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function fillInAndSend() {
  const { container } = render(
    <ThemeProvider>
      <ContactForm />
    </ThemeProvider>
  );
  const enter = (name: string, value: string) =>
    fireEvent.input(container.querySelector(`[name="${name}"]`)!, { target: { value } });
  enter('name', 'Pat');
  enter('email', 'pat@example.com');
  enter('message', 'Hello there');
  fireEvent.click(screen.getByText('Tick captcha'));
  fireEvent.click(screen.getByRole('button', { name: 'SEND' }));
  return container;
}

describe('ContactForm sending', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SEND_EMAIL_ENDPOINT', ENDPOINT);
    vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', 'test-key');
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    fetchMock.mockReset();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows success when the service confirms the message', async () => {
    fetchMock.mockResolvedValue(jsonReply({ ok: true, next: '/thanks' }));
    fillInAndSend();

    expect(await screen.findByText(/Thank you for reaching out/)).toBeInTheDocument();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(JSON.parse(options.body)).toMatchObject({
      name: 'Pat',
      email: 'pat@example.com',
      message: 'Hello there',
      'g-recaptcha-response': 'captcha-token',
    });
  });

  it.each([
    ['a web page instead of a confirmation', () => new Response('<html>Thanks!</html>')],
    ['a success status without a confirmation', () => jsonReply({})],
    ['ok: false', () => jsonReply({ ok: false })],
    ['an error status', () => jsonReply({ error: 'Form not found' }, 404)],
  ])('shows an error and keeps the message when the reply is %s', async (_description, reply) => {
    fetchMock.mockResolvedValue(reply());
    const container = fillInAndSend();

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not be confirmed as sent/);
    expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
    expect(container.querySelector('textarea')).toHaveValue('Hello there');
  });

  it('shows an error when the service cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    fillInAndSend();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
  });
});
