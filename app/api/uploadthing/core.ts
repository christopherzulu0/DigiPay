import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const f = createUploadthing();

export const ourFileRouter = {
  dependentDocument: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
        const session = await auth();

        if (!session || session.userId === null) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let user = await prisma.user.findUnique({
            where:{
                clerkUserId: session?.userId
            },
            select:{
                id:true,
                role:true,
                clerkUserId:true,

            }
        })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

      return { userId: user?.clerkUserId};
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("file url", file.url);
      
      return { url: file.url };
    }),

  kycIdImage: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
        const session = await auth();

        if (!session || session.userId === null) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let user = await prisma.user.findUnique({
            where:{
                clerkUserId: session?.userId
            },
            select:{
                id:true,
                role:true,
                clerkUserId:true,

            }
        })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
      return { userId: user?.clerkUserId};
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  kycDocuments: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
        const session = await auth();

        if (!session || session.userId === null) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let user = await prisma.user.findUnique({
            where:{
                clerkUserId: session?.userId
            },
            select:{
                id:true,
                role:true,
                clerkUserId:true,

            }
        })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
      return { userId: user?.clerkUserId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  nrcUpload: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const session = await auth();

      if (!session || session.userId === null) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      let user = await prisma.user.findUnique({
        where: {
          clerkUserId: session?.userId
        },
        select: {
          id: true,
          role: true,
          clerkUserId: true,
        }
      });
      
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      
      return { userId: user?.clerkUserId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  nrcFrontImage: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const session = await auth();
      if (!session || !session.userId) {
        throw new Error('Unauthorized');
      }
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  nrcBackImage: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const session = await auth();
      if (!session || !session.userId) {
        throw new Error('Unauthorized');
      }
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  nrcPdfDocument: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const session = await auth();
      if (!session || !session.userId) {
        throw new Error('Unauthorized');
      }
      return { userId: session.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url };
    }),

  cooperativeImage: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 }
  })
    .middleware(async () => {
      const { userId } = await auth();
      
      if (!userId) throw new Error("Unauthorized");

      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("file url", file.url);
      
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

