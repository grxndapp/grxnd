import { Body, Button, Container, Head, Html, Img, Link, Preview, Section, Text } from '@react-email/components';
import { ReactNode } from 'react';

type ProNoticeEmailProps = {
   username: string | null;
   preview: string;
   /** One paragraph each. */
   lines: ReactNode[];
   button?: { label: string; href: string };
}

const site = "https://www.grxnd.app";

/** The short, factual emails about a free trial: it started, it's about to end, and the first payment. */
export default function ProNoticeEmail ({ username, preview, lines, button }: ProNoticeEmailProps) {
   return (
      <Html>
         <Head />
         <Body style={main}>
            <Preview>{preview}</Preview>
            <Container style={container}>
               <Img src={`${site}/logo.png`} width="50" height="50" alt="grxnd logo" />
               <br />
               <Section style={section}>
                  <Text style={text}>Hey <strong>{username || 'there'}</strong>,</Text>
                  {lines.map((line, index) => <Text key={index} style={text}>{line}</Text>)}
                  {button && <Text style={text}><Button style={buttonStyle} href={button.href} target='_blank'>{button.label}</Button></Text>}
                  <Text style={text}>The Grxnd Team</Text>
               </Section>
               <Text style={footer}>
                  <Link style={link} href={site} target='_blank'>Grxnd</Link> ・ Glasgow, Scotland ・ <Link style={link} href="mailto:grxndapp@gmail.com">grxndapp@gmail.com</Link>
               </Text>
            </Container>
         </Body>
      </Html>
   );
}

const main = {
   backgroundColor: '#ffffff',
   color: '#24292e',
   fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif,"Apple Color Emoji","Segoe UI Emoji"',
};
const container = { maxWidth: '480px', margin: '0 auto', padding: '20px 0 48px' };
const section = { padding: '24px', border: 'solid 1px #dedede', borderRadius: '5px' };
const text = { margin: '0 0 14px 0', textAlign: 'left' as const };
const buttonStyle = { fontSize: '14px', backgroundColor: '#1131ff', color: '#fff', lineHeight: 1.5, borderRadius: '0.5em', padding: '12px 24px' };
const link = { color: '#006eec', fontSize: '12px' };
const footer = { color: '#6a737d', fontSize: '12px', textAlign: 'center' as const, marginTop: '30px' };
