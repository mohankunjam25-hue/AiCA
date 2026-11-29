import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { GeminiAnalysisClient } from '@aica/ai-engine';

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://mohankunjam25_db_user:2IbsLLUqmS017rhH@cluster0.id9hvt3.mongodb.net/aica_lab?retryWrites=true&w=majority';

async function seedTranslations() {
  console.log('[Seeder] Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI);
  console.log('[Seeder] Connected to MongoDB Atlas successfully.');

  const collection = mongoose.connection.collection('problems');
  const client = new GeminiAnalysisClient();

  const problems = await collection
    .find({ status: { $in: ['PUBLISHED', null] } })
    .project({
      title: 1,
      slug: 1,
      description: 1,
      constraints: 1,
      examples: 1,
      translations: 1
    })
    .toArray();

  console.log(`[Seeder] Found ${problems.length} published curriculum problems.`);

  let updatedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < problems.length; i++) {
    const prob = problems[i];
    const hasHi = Boolean(prob.translations?.hi?.description);
    const hasHinglish = Boolean(prob.translations?.hinglish?.description);

    if (hasHi && hasHinglish) {
      console.log(`[${i + 1}/${problems.length}] SKIP: "${prob.title}" (already translated)`);
      skippedCount++;
      continue;
    }

    console.log(`[${i + 1}/${problems.length}] Translating: "${prob.title}"...`);

    const updateFields: Record<string, any> = {};

    try {
      if (!hasHi) {
        const hiTrans = await client.translateProblemContent(
          {
            title: prob.title,
            description: prob.description || '',
            constraints: prob.constraints || [],
            examples: prob.examples || []
          },
          'hi'
        );
        updateFields['translations.hi'] = hiTrans;
        console.log(`  ✓ Hindi done: "${hiTrans.title}"`);
      }

      if (!hasHinglish) {
        const hinglishTrans = await client.translateProblemContent(
          {
            title: prob.title,
            description: prob.description || '',
            constraints: prob.constraints || [],
            examples: prob.examples || []
          },
          'hinglish'
        );
        updateFields['translations.hinglish'] = hinglishTrans;
        console.log(`  ✓ Hinglish done: "${hinglishTrans.title}"`);
      }

      if (Object.keys(updateFields).length > 0) {
        await collection.updateOne({ _id: prob._id }, { $set: updateFields });
        updatedCount++;
      }

      // Small pause to be gentle on API quotas
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (err: any) {
      console.error(`  ✗ Error translating "${prob.title}":`, err.message);
    }
  }

  console.log('\n=========================================');
  console.log(`[Seeder Complete] Total: ${problems.length}, Updated: ${updatedCount}, Skipped: ${skippedCount}`);
  console.log('=========================================');

  await mongoose.disconnect();
}

seedTranslations().catch((err) => {
  console.error('[Seeder Fatal Error]:', err);
  process.exit(1);
});
