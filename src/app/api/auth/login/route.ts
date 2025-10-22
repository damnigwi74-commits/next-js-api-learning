import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/auth";
import  prisma  from "@/lib/prisma";


// we wrap multer in a Next.js-compatible handler
export const POST = async (req: Request) => {
  try {
    const formData = await req.formData();
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phoneNumber = formData.get("phoneNumber") as string;
    const gender = formData.get("gender") as string;
    const idNumber = formData.get("idNumber") as string;
    const location = formData.get("location") as string;
    const password = formData.get("password") as string;
    const file = formData.get("profileImg") as File | null;

    if (!name || !email || !password) {
      return NextResponse.json({ status: "01",error: "Missing fields" }, { status: 200 });
    }

    const hashedPassword = await hashPassword(password);

    let profileImgPath = null;
    if (file) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filePath = `public/uploads/${Date.now()}-${file.name}`;
      await import("fs/promises").then(fs => fs.writeFile(filePath, buffer));
      profileImgPath = filePath.replace("public", "");
    }

    const user = await prisma.user.create({
      data: {
        name:name,
        email:email,
        phoneNumber:phoneNumber,
        gender:gender,
        idNumber:idNumber,
        location:location,
        password: hashedPassword,
        profileImg: profileImgPath ?? undefined,
      },
    });

    return NextResponse.json({ status: "00",data: user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({status: "01", error: "Registration failed" }, { status: 200 });
  }
};
