'use client'
import AppWrapper from '@/components/AppWrapper/AppWrapper';
import AwaitButton from '@/components/AwaitButton/AwaitButton';
import CameraPreview from '@/components/CameraPreview/CameraPreview';
import GrxndTutorResult from './GrxndTutorResult';
import Card from '@/components/Card/Card';
import Spacing from '@/components/Spacing/Spacing';
import { HomePageCardStyles } from '@/styles-extra/styles';
import { useSplashScreen } from '@/components/SplashScreen/SplashScreenContext';
import { useUser } from '@/hooks/useUser';
import { getDeviceType } from '@/lib/device';
import { Calculator, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react'
import { toast } from 'sonner';
import { generateUsingAi } from '../actions/ai';
import { grxndTutorPrompt } from '@/prompts/grxndTutor';
import { ResponseFormats } from '@/prompts/responseFormats';
import { uploadPresigned } from '@vercel/blob/client';
import { addTutorUsage } from '../actions/tutor';
import { useModal } from '@/components/Modal/ModalContext';
import { formatMilliseconds } from '@/utils/date';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import ProUpgradeCta from '@/components/ProUpgradeCta/ProUpgradeCta';
import RenderMarkdown from '@/components/RenderMarkdown/RenderMarkdown';

type ImageResult = {
   file: File;
   blob: Blob;
   base64: string;
   dataUrl: string;
};

type GrxndTutorPage = {
	userTutorUsage: TutorUsage[];
}

export default function GrxndTutorPage ({ userTutorUsage }: GrxndTutorPage) {
   const { user } = useUser();
   const { openSplash, closeSplash } = useSplashScreen();
   const { showModal } = useModal();
	const router = useRouter();

   const [device, setDevice] = useState<"mobile" | "desktop" | null>(null);
   const [photo, setPhoto] = useState<ImageResult | null>(null);
	const [publicPhotoUrl, setPublicPhotoUrl] = useState("");

	const [tutorResponse, setTutorResponse] = useState<TutorResponse | null>(null);

   useEffect(() => { setDevice(getDeviceType()) }, []);
	
   const TutorCardStyles = {
      ...HomePageCardStyles,
      maxWidth: "unset", cursor: "pointer"
   }
	
	function handleShowUpgradeModal () {
		showModal({
			content: <div className="box full pd-1 pdx-1"><ProUpgradeCta /></div>,
		})
	}

   function handleLoadingGrxndTutor () {
		openSplash({
			title: <>Cooking Answers</>,
			description: <>{user?.name}, I'm working on your current problem...</>,
			style: "grxnd-tutor",
			actions: []
		})
   }

   async function handleAnsweringQuestionTutor (callback: Function) {
      if (!user) {
         toast.error("User not found. Please try again")
         callback();
         return;
      }
      if (!photo) {
         toast.error("Please take a photo of the question")
         callback();
         return;
      }
		handleLoadingGrxndTutor();

		try {
			let uploadedFile;
			if (photo.file) {
				const blob = await uploadPresigned(`grxnd-uploads/${user?.email}/${photo.file.name}`, photo.file, {
					access: "public",
					handleUploadUrl: "/api/file/upload?access=public",
					contentType: photo.file.type
				});
				console.log(blob)
				uploadedFile = {
					pathname: blob.pathname,
					url: blob.url,
					name: photo.file.name
				};
			}
			if (!uploadedFile) {
				toast.error("Failed to upload your file");
				callback()
				return;
			}
			const data = await generateUsingAi({
				prompt: grxndTutorPrompt(),
				responseFormat: ResponseFormats.GrxndTutor,
				imageUrl: uploadedFile.url
			})

			if (data.success == false) {
				openSplash({
					title: "Error",
					description: data.error,
					style: "error",
					actions: [
						{
							appearance: "normal",
							action: () => closeSplash(),
							label: <><RotateCcw size={18} /> Try Again</>
						}
					],
				})
				callback()
				return;
			}
			
			await handleCreateTutorUsage(data.data, uploadedFile.url);
			setTutorResponse(data.data);
			setPublicPhotoUrl(uploadedFile.url)

			callback();
			closeSplash();
		} catch (err) {
			openSplash({
				title: "Error",
				description: "Something happened, an error occurred!",
				style: "error",
				actions: [
					{
						appearance: "normal",
						action: () => closeSplash(),
						label: <><RotateCcw size={18} /> Try Again</>
					}
				],
			})
			callback()
			return;
		}
   }

	async function handleCreateTutorUsage (tutorUsage: any, imageUrl: string) {
		await addTutorUsage(tutorUsage, imageUrl);
	}

	function scrollAllToTop() {
		document.scrollingElement?.scrollTo({ top: 0, behavior: "instant" });

		document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
			if (el.scrollTop !== 0) {
				el.scrollTo({ top: 0, behavior: "instant" });
			}
		});
	}
   
   return (
      <AppWrapper>
         <div className="box full">
				<div className="text-xxl bold-800 full accent-color-gradient-dark-text">Grxnd Tutor 🎓</div>
				<AnimatePresence mode="wait" initial={false}>
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.4, ease: "easeIn" }}
					>
						{(tutorResponse == null) ? (<>
							<div className="box full dfb column align-start justify-start">
								<div className="text-s mb-1">Take a photo of the question and I will answer it.</div>
								<div className="box full pd-1 mw-500">
									<div className={`box full mw-500 dfb ${device == "desktop" ? "" : "justify-center"}`}>
										<CameraPreview onSetPhoto={questionPhoto => setPhoto(questionPhoto)}/>
									</div>
									{(photo !== null) && (
										<div className={`box full mw-500 pd-1 dfb ${device == "desktop" ? "" : "justify-center"}`}>
											{user?.is_subscribed ? (
												<AwaitButton className="xs pd-14 full accent-hover radius-20" onClick={handleAnsweringQuestionTutor}>
													<Calculator size={17} /> Get Answer
												</AwaitButton>
											) : (<>
												{userTutorUsage.length > 0 ? (
													<button className="xs pd-14 full accent-hover radius-20" onClick={handleShowUpgradeModal}>
														<Calculator size={17} /> Get Answer
													</button>
												) : (
													<AwaitButton className="xs pd-14 full accent-hover radius-20" onClick={handleAnsweringQuestionTutor}>
														<Calculator size={17} /> Get Answer
													</AwaitButton>
												)}
											</>)}
										</div>
									)}
									<div className="text-xxs pd-05 full text-center">Please upload/take a clear photo as AI can make mistakes</div>
								</div>
							</div>
							<Spacing />
							{userTutorUsage.length > 0 && (<>
								<div className="box full pd-1">
									<div className="text-xxl bold-800 full accent-color-gradient-dark-text">Tutor History</div>
									<div className="box full dfb column gap-10 pd-05">
										{userTutorUsage.map(tutorUsage => (
											<Card key={tutorUsage.id} styles={TutorCardStyles} onClick={() => router.push(`/grxnd-tutor/${tutorUsage.tutorUsageId}`)}>
												<div className="box full dfb column gap-10">
													<div className="text-s full bold-600 accent-color-gradient-text">Question</div>
													<RenderMarkdown content={JSON.parse(tutorUsage.lastTutorResponse).question} />
													<div className="text-xxs full">Solved on {formatMilliseconds(new Date(tutorUsage.createdAt).getTime(), false)}</div>
												</div>
											</Card>
										))}
									</div>
								</div>
								<Spacing size={5} />
							</>)}
						</>) : (<>
							<GrxndTutorResult 
								imageUrl={publicPhotoUrl}
								result={tutorResponse}
								handleTakeAnother={() => {
									setPhoto(prev => null)
									setPublicPhotoUrl("")
									setTutorResponse(prev => null)
									scrollAllToTop();
								}}
							/>
						</>)}
					</motion.div>
				</AnimatePresence>
         </div>
      </AppWrapper>
   )
}